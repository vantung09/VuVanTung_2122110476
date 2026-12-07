<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Image columns that admins can fill with an external link: widen them so long CDN URLs fit.
     *
     * @var array<string, array<string, bool>> table => [column => nullable]
     */
    private array $columns = [
        'site_settings' => ['logo' => true, 'favicon' => true],
        'brands' => ['logo' => true],
        'posts' => ['thumbnail' => true],
        'banners' => ['image' => false],
    ];

    public function up(): void
    {
        $this->resize(fn (Blueprint $table, string $column) => $table->text($column));
    }

    public function down(): void
    {
        $this->resize(fn (Blueprint $table, string $column) => $table->string($column));
    }

    /**
     * @param  callable(Blueprint, string): \Illuminate\Database\Schema\ColumnDefinition  $define
     */
    private function resize(callable $define): void
    {
        foreach ($this->columns as $tableName => $columns) {
            Schema::table($tableName, function (Blueprint $table) use ($columns, $define): void {
                foreach ($columns as $column => $nullable) {
                    $define($table, $column)->nullable($nullable)->change();
                }
            });
        }
    }
};
