<?php

namespace Tests\Feature\Admin;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductBulkStoreTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_multiple_products_in_one_request(): void
    {
        $admin = User::factory()->create([
            'role' => 'admin',
            'email_verified_at' => now(),
            'is_active' => true,
        ]);

        $category = Category::create([
            'name' => 'อุปกรณ์ไฟฟ้า',
            'description' => 'Test category',
            'is_active' => true,
        ]);

        $response = $this->actingAs($admin)->post('/admin/products', [
            'products' => [
                [
                    'name' => 'สินค้า A',
                    'sku' => 'SKU-A-001',
                    'category_id' => $category->id,
                    'price' => 100,
                    'cost_price' => 80,
                    'quantity' => 5,
                    'min_stock' => 2,
                    'warranty' => 0,
                    'is_active' => true,
                ],
                [
                    'name' => 'สินค้า B',
                    'sku' => 'SKU-B-001',
                    'category_id' => $category->id,
                    'price' => 200,
                    'cost_price' => 160,
                    'quantity' => 8,
                    'min_stock' => 3,
                    'warranty' => 1,
                    'warranty_days' => 30,
                    'is_active' => true,
                ],
            ],
        ]);

        $response->assertRedirect('/admin/products');
        $this->assertDatabaseCount('products', 2);
        $this->assertTrue(Product::where('sku', 'SKU-A-001')->exists());
        $this->assertTrue(Product::where('sku', 'SKU-B-001')->exists());
    }
}
