<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class AccountFormatValidationTest extends TestCase
{
    use RefreshDatabase;

    /** @return array<string, array{string, string}> */
    public static function invalidFields(): array
    {
        return [
            'password with exactly 6 characters' => ['password', 'Abc@12'],
            'password without a digit' => ['password', 'Matkhau@'],
            'password without a special character' => ['password', 'Matkhau123'],
            'accented letter is not a special character' => ['password', 'Mậtkhẩu123'],
            'email without @' => ['email', 'thuha.example.com'],
            'email without a domain extension' => ['email', 'thuha@example'],
            'phone with 9 digits' => ['phone', '091234567'],
            'phone with 11 digits' => ['phone', '09123456789'],
            'phone with an unknown prefix' => ['phone', '0112345678'],
            'phone containing letters' => ['phone', '09123abc78'],
        ];
    }

    #[DataProvider('invalidFields')]
    public function test_register_rejects_invalid_format(string $field, string $value): void
    {
        $this->register([$field => $value])
            ->assertUnprocessable()
            ->assertOnlyJsonValidationErrors($field);
        $this->assertDatabaseCount('users', 0);
    }

    public function test_register_accepts_valid_formats(): void
    {
        $this->register(['password' => 'Abc@123'])->assertCreated();
        $this->register(['email' => 'thuha2@example.com', 'phone' => '+84912345678'])->assertCreated();
    }

    public function test_reset_password_enforces_password_format(): void
    {
        User::factory()->create(['email' => 'thuha@example.com']);
        DB::table('password_reset_tokens')->insert([
            'email' => 'thuha@example.com',
            'token' => Hash::make('123456'),
            'created_at' => now(),
        ]);
        $payload = fn (string $password): array => [
            'email' => 'thuha@example.com',
            'token' => '123456',
            'password' => $password,
            'password_confirmation' => $password,
        ];

        $this->postJson('/api/auth/reset-password', $payload('Matkhau123'))->assertOnlyJsonValidationErrors('password');
        $this->postJson('/api/auth/reset-password', $payload('Matkhau@123'))->assertOk();
    }

    public function test_profile_enforces_formats_only_when_password_is_changed(): void
    {
        $user = User::factory()->create(['password' => Hash::make('matkhaucu')]);
        $profile = ['name' => 'Thu Hà', 'phone' => '0912345678'];

        $this->actingAs($user)->putJson('/api/member/profile', $profile)->assertOk();
        $this->putJson('/api/member/profile', ['phone' => '0112345678'] + $profile)
            ->assertOnlyJsonValidationErrors('phone');

        $change = fn (string $password): array => $profile + [
            'current_password' => 'matkhaucu',
            'new_password' => $password,
            'new_password_confirmation' => $password,
        ];
        $this->putJson('/api/member/profile', $change('Matkhau123'))->assertOnlyJsonValidationErrors('new_password');
        $this->putJson('/api/member/profile', $change('Matkhau@123'))->assertOk();
    }

    /** @param array<string, string> $overrides */
    private function register(array $overrides)
    {
        $data = $overrides + [
            'name' => 'Nguyễn Thu Hà',
            'email' => 'thuha@example.com',
            'phone' => '0912345678',
            'password' => 'Matkhau@123',
        ];

        return $this->postJson('/api/auth/register', $data + ['password_confirmation' => $data['password']]);
    }
}
