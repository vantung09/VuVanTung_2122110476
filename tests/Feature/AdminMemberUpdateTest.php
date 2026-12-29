<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class AdminMemberUpdateTest extends TestCase
{
    use RefreshDatabase;

    private const VALID = [
        'name' => 'Nguyễn Thu Hà',
        'email' => 'thuha@example.com',
        'phone' => '0912345678',
        'address' => '18 Lý Thường Kiệt, Hà Nội',
    ];

    public function test_admin_updates_member_information(): void
    {
        $member = $this->member();

        $this->actingAsAdmin()
            ->putJson("/api/admin/members/{$member->id}", ['email' => ' ThuHa@Example.com '] + self::VALID)
            ->assertOk()
            ->assertJsonPath('member.name', 'Nguyễn Thu Hà')
            ->assertJsonPath('member.email', 'thuha@example.com');

        $this->assertDatabaseHas('users', ['id' => $member->id] + self::VALID);
    }

    public function test_member_can_keep_their_own_email_and_clear_the_address(): void
    {
        $member = $this->member(['email' => 'thuha@example.com', 'address' => 'Địa chỉ cũ']);

        $this->actingAsAdmin()
            ->putJson("/api/admin/members/{$member->id}", ['address' => ''] + self::VALID)
            ->assertOk();

        $this->assertNull($member->fresh()->address);
    }

    public function test_role_status_and_password_cannot_be_changed_here(): void
    {
        $member = $this->member();
        $oldHash = $member->password;

        $this->actingAsAdmin()
            ->putJson("/api/admin/members/{$member->id}", self::VALID + [
                'role' => 'admin', 'status' => 'locked', 'password' => 'Matkhau@123',
            ])
            ->assertOk();

        $member->refresh();
        $this->assertSame(['member', 'active', $oldHash], [$member->role, $member->status, $member->password]);
    }

    /** @return array<string, array{string, string}> */
    public static function invalidFields(): array
    {
        return [
            'empty name' => ['name', ''],
            'malformed email' => ['email', 'thuha@example'],
            'email of another account, different case' => ['email', 'Taken@Example.com'],
            'phone with an unknown prefix' => ['phone', '0112345678'],
        ];
    }

    #[DataProvider('invalidFields')]
    public function test_invalid_information_is_rejected(string $field, string $value): void
    {
        $this->member(['email' => 'taken@example.com']);
        $member = $this->member(['name' => 'Tên cũ']);

        $this->actingAsAdmin()
            ->putJson("/api/admin/members/{$member->id}", [$field => $value] + self::VALID)
            ->assertUnprocessable()
            ->assertOnlyJsonValidationErrors($field);

        $this->assertSame('Tên cũ', $member->fresh()->name);
    }

    public function test_staff_accounts_cannot_be_edited_as_members(): void
    {
        $staff = User::factory()->create(['name' => 'Biên tập', 'role' => 'editor', 'status' => 'active']);

        $this->actingAsAdmin()
            ->putJson("/api/admin/members/{$staff->id}", self::VALID)
            ->assertNotFound()
            ->assertJsonPath('message', 'Không tìm thấy thành viên.');

        $this->assertSame('Biên tập', $staff->fresh()->name);
    }

    public function test_members_cannot_use_the_admin_endpoint(): void
    {
        $member = $this->member(['name' => 'Tên cũ']);

        $this->actingAs($member)
            ->putJson("/api/admin/members/{$member->id}", self::VALID)
            ->assertUnauthorized();

        $this->assertSame('Tên cũ', $member->fresh()->name);
    }

    /** @param array<string, string> $attributes */
    private function member(array $attributes = []): User
    {
        return User::factory()->create($attributes + ['role' => 'member', 'status' => 'active']);
    }

    private function actingAsAdmin(): static
    {
        return $this->actingAs(User::factory()->create(['role' => 'admin', 'status' => 'active']));
    }
}
