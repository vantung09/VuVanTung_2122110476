<?php

namespace Tests\Feature\Api;

use App\Mail\ChangePasswordOtpMail;
use App\Models\User;
use App\Models\UserOtp;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

/**
 * BTVN: API bảng users — đăng ký, xem, sửa, đăng nhập/đăng xuất, đổi mật khẩu bằng OTP.
 */
class UserAccountApiTest extends TestCase
{
    use RefreshDatabase;

    private const MEMBER = 'khachhang@tungflower.vn';

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
        Mail::fake();
    }

    private function user(string $email = self::MEMBER): User
    {
        return User::where('email', $email)->firstOrFail();
    }

    /** Mỗi request dùng đúng token được gửi, không giữ người dùng của request trước. */
    private function as(string $token): static
    {
        $this->app['auth']->forgetGuards();

        return $this->withToken($token);
    }

    private function sendOtp(string $token, string $password = 'Member@123'): TestResponse
    {
        return $this->as($token)->postJson('/api/v1/auth/password/otp', ['current_password' => $password]);
    }

    private function change(string $token, string $otp, string $password = 'MatKhauMoi1'): TestResponse
    {
        return $this->as($token)->putJson('/api/v1/auth/password', [
            'otp' => $otp, 'password' => $password, 'password_confirmation' => $password,
        ]);
    }

    private function wrong(string $otp): string
    {
        return $otp === '000000' ? '111111' : '000000';
    }

    public function test_register_validates_and_always_creates_a_member(): void
    {
        $payload = [
            'name' => 'Lê Thu Hà', 'email' => ' ThuHa@Example.com ', 'phone' => '0912888999',
            'password' => 'secret12', 'password_confirmation' => 'secret12', 'role' => 'admin',
        ];

        $this->postJson('/api/v1/auth/register', $payload)
            ->assertCreated()
            ->assertJsonPath('data.email', 'thuha@example.com')
            ->assertJsonPath('data.role', 'member')
            ->assertJsonStructure(['token', 'data' => ['id', 'name', 'phone']])
            ->assertJsonMissingPath('data.password');

        // Trùng email (khác hoa thường), SĐT sai, xác nhận mật khẩu không khớp.
        $this->postJson('/api/v1/auth/register', ['email' => 'THUHA@example.com', 'phone' => '123', 'password_confirmation' => 'x'] + $payload)
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email', 'phone', 'password']);
    }

    public function test_view_and_update_profile_without_touching_protected_fields(): void
    {
        $this->getJson('/api/v1/me')->assertUnauthorized();
        $token = $this->user()->createToken('test')->plainTextToken;

        $this->as($token)->getJson('/api/v1/me')->assertOk()->assertJsonPath('data.email', self::MEMBER);

        $this->as($token)->putJson('/api/v1/me', ['name' => 'Tên Mới'])->assertJsonValidationErrors('phone');
        $this->as($token)->putJson('/api/v1/me', [
            'name' => 'Tên Mới', 'phone' => '0987654321', 'address' => 'Hà Nội',
            'email' => 'khac@example.com', 'role' => 'admin', 'status' => 'locked', 'password' => 'hacked123',
            'current_password' => 'Member@123', 'new_password' => 'hacked123', 'new_password_confirmation' => 'hacked123',
        ])->assertOk()->assertJsonPath('data.name', 'Tên Mới')->assertJsonPath('data.role', 'member');

        // PATCH chỉ đổi trường được gửi.
        $this->as($token)->patchJson('/api/v1/me', ['phone' => '0911222333'])->assertOk()
            ->assertJsonPath('data.phone', '0911222333')
            ->assertJsonPath('data.name', 'Tên Mới')
            ->assertJsonPath('data.address', 'Hà Nội');
        $this->as($token)->patchJson('/api/v1/me', ['name' => ''])->assertJsonValidationErrors('name');

        $user = $this->user(); // email không đổi
        $this->assertSame('active', $user->status);
        $this->assertTrue(Hash::check('Member@123', $user->password));
    }

    public function test_member_and_admin_login_and_logout(): void
    {
        foreach ([
            ['/api/v1/auth/login', '/api/v1/auth/logout', self::MEMBER, 'Member@123'],
            ['/api/v1/admin/login', '/api/v1/admin/logout', 'admin@tungflower.vn', 'Admin@123'],
        ] as [$login, $logout, $email, $password]) {
            $token = $this->postJson($login, compact('email', 'password'))->assertOk()->json('token');
            $this->as($token)->getJson('/api/v1/me')->assertOk()->assertJsonPath('data.email', $email);
            $this->as($token)->postJson($logout)->assertOk();
            $this->as($token)->getJson('/api/v1/me')->assertUnauthorized();
        }
    }

    public function test_change_password_with_otp_and_sign_out_other_devices(): void
    {
        $user = $this->user();
        $token = $user->createToken('this')->plainTextToken;
        $other = $user->createToken('other')->plainTextToken;

        $this->change($token, '123456')->assertJsonValidationErrors('otp'); // chưa yêu cầu mã
        $this->sendOtp($token, 'sai-mat-khau')->assertJsonValidationErrors('current_password');
        Mail::assertNothingSent();

        $otp = $this->sendOtp($token)->assertOk()->json('dev_otp');
        Mail::assertSent(ChangePasswordOtpMail::class, function (ChangePasswordOtpMail $mail) use ($otp) {
            return $mail->hasTo(self::MEMBER) && $mail->otpCode === $otp && str_contains($mail->render(), $otp);
        });
        $this->assertNotSame($otp, UserOtp::sole()->code_hash);

        $this->sendOtp($token)->assertTooManyRequests()->assertHeader('Retry-After');
        $this->change($token, $otp, 'Member@123')->assertJsonValidationErrors('password'); // trùng mật khẩu cũ

        $this->change($token, $otp)->assertOk();
        $this->change($token, $otp, 'LanNua123')->assertJsonValidationErrors('otp'); // mã chỉ dùng một lần

        $this->as($token)->getJson('/api/v1/me')->assertOk();
        $this->as($other)->getJson('/api/v1/me')->assertUnauthorized();
        $this->postJson('/api/v1/auth/login', ['email' => self::MEMBER, 'password' => 'Member@123'])->assertUnprocessable();
        $this->postJson('/api/v1/auth/login', ['email' => self::MEMBER, 'password' => 'MatKhauMoi1'])->assertOk();
    }

    public function test_otp_is_void_after_five_wrong_tries_or_ten_minutes(): void
    {
        $token = $this->user()->createToken('test')->plainTextToken;

        $otp = $this->sendOtp($token)->assertOk()->json('dev_otp');
        for ($i = 0; $i < UserOtp::MAX_ATTEMPTS; $i++) {
            $this->change($token, $this->wrong($otp))->assertJsonValidationErrors('otp');
        }
        $this->change($token, $otp)->assertUnprocessable(); // mã đúng cũng không dùng được nữa
        $this->sendOtp($token)->assertTooManyRequests(); // vẫn phải chờ hết 60 giây

        $this->travel(61)->seconds();
        $otp = $this->sendOtp($token)->assertOk()->json('dev_otp');
        $this->travel(UserOtp::VALID_MINUTES + 1)->minutes();
        $this->change($token, $otp)->assertUnprocessable()
            ->assertJsonPath('errors.otp.0', 'Mã OTP đã hết hạn, vui lòng yêu cầu mã mới.');

        $this->assertTrue(Hash::check('Member@123', $this->user()->password));
    }

    public function test_admin_changes_password_with_own_otp_only(): void
    {
        $admin = $this->postJson('/api/v1/admin/login', ['email' => 'admin@tungflower.vn', 'password' => 'Admin@123'])->json('token');
        $member = $this->user()->createToken('test')->plainTextToken;

        $otp = $this->sendOtp($admin, 'Admin@123')->assertOk()->json('dev_otp');
        $this->change($member, $otp)->assertUnprocessable(); // OTP của người khác
        $this->change($admin, $otp, 'Admin@456')->assertOk();
        $this->postJson('/api/v1/admin/login', ['email' => 'admin@tungflower.vn', 'password' => 'Admin@456'])->assertOk();
    }

    public function test_otp_is_not_returned_in_production(): void
    {
        $token = $this->user()->createToken('test')->plainTextToken;
        $this->app['env'] = 'production';

        $this->sendOtp($token)->assertOk()->assertJsonMissingPath('dev_otp');
    }
}
