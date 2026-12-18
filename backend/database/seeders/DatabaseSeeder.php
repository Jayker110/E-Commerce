<?php

namespace Database\Seeders;

use App\Models\AuditLog;
use App\Models\CustomRole;
use App\Models\Discount;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Post;
use App\Models\Product;
use App\Models\PurchaseOrder;
use App\Models\SeoMetadata;
use App\Models\SiteSetting;
use App\Models\Supplier;
use App\Models\SupportTicket;
use App\Models\UrlRedirect;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Users
        $admin = User::firstOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name' => 'Admin User',
                'password' => Hash::make('password123'),
                'role' => User::ROLE_ADMIN,
                'status' => 'active',
                'email_verified_at' => now(),
                'last_login_at' => now(),
            ]
        );

        $staff = User::firstOrCreate(
            ['email' => 'staff@example.com'],
            [
                'name' => 'Staff Member',
                'password' => Hash::make('password123'),
                'role' => User::ROLE_STAFF,
                'status' => 'active',
                'email_verified_at' => now(),
                'last_login_at' => now()->subHours(3),
            ]
        );

        $customer1 = User::firstOrCreate(
            ['email' => 'customer1@example.com'],
            [
                'name' => 'Alex Johnson',
                'password' => Hash::make('password123'),
                'role' => User::ROLE_CUSTOMER,
                'status' => 'active',
                'email_verified_at' => now(),
                'last_login_at' => now()->subDays(1),
            ]
        );

        $customer2 = User::firstOrCreate(
            ['email' => 'customer2@example.com'],
            [
                'name' => 'Sarah Connor',
                'password' => Hash::make('password123'),
                'role' => User::ROLE_CUSTOMER,
                'status' => 'active',
                'email_verified_at' => now(),
                'last_login_at' => now()->subDays(4),
            ]
        );

        $customer3 = User::firstOrCreate(
            ['email' => 'customer3@example.com'],
            [
                'name' => 'Michael Chen',
                'password' => Hash::make('password123'),
                'role' => User::ROLE_CUSTOMER,
                'status' => 'active',
                'email_verified_at' => now(),
                'last_login_at' => now()->subDays(2),
            ]
        );

        // 2. Site Settings
        $settings = [
            'site_name' => 'NovaStore Premium Electronics',
            'hero_logo' => 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80',
            'hero_banner_image' => 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1600&auto=format&fit=crop&q=80',
            'hero_headline' => 'Next-Gen Gear for Modern Creators & Pioneers',
        ];

        foreach ($settings as $key => $value) {
            SiteSetting::updateOrCreate(['key' => $key], ['value' => $value]);
        }

        // 3. Products
        $productsData = [
            [
                'name' => 'AeroSound Pro Wireless Headphones',
                'slug' => 'aerosound-pro-wireless-headphones',
                'description' => 'Flagship noise-cancelling over-ear headphones featuring custom 45mm beryllium drivers, 40-hour battery life, and spatial audio support.',
                'price' => 299.99,
                'stock' => 35,
                'image_url' => 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
                'status' => 'active',
            ],
            [
                'name' => 'Lumix Horizon 4K Ultra Webcam',
                'slug' => 'lumix-horizon-4k-ultra-webcam',
                'description' => 'Studio-grade 4K 60fps streaming camera with AI autofocus, dual noise-reducing microphones, and HDR color optimization.',
                'price' => 149.50,
                'stock' => 18,
                'image_url' => 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&auto=format&fit=crop&q=80',
                'status' => 'active',
            ],
            [
                'name' => 'Chronos Minimalist Smartwatch V2',
                'slug' => 'chronos-minimalist-smartwatch-v2',
                'description' => 'Titanium bezel smartwatch with continuous health tracking, sapphire glass screen, and 14-day battery life on a single magnetic charge.',
                'price' => 249.00,
                'stock' => 4,
                'image_url' => 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
                'status' => 'active',
            ],
            [
                'name' => 'Veloce Mechanical Ergonomic Keyboard',
                'slug' => 'veloce-mechanical-ergonomic-keyboard',
                'description' => 'Custom hot-swappable tactile switches, gasket-mounted sound dampening, and programmable RGB underglow with CNC aluminum body.',
                'price' => 189.99,
                'stock' => 22,
                'image_url' => 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80',
                'status' => 'active',
            ],
            [
                'name' => 'GlidePad Precision Gaming Mouse',
                'slug' => 'glidepad-precision-gaming-mouse',
                'description' => 'Ultra-lightweight 58g wireless gaming mouse with 26K DPI optical sensor and 100% PTFE feet for effortless tracking.',
                'price' => 79.99,
                'stock' => 50,
                'image_url' => 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800&auto=format&fit=crop&q=80',
                'status' => 'active',
            ],
            [
                'name' => 'PulseStudio USB-C Condenser Mic',
                'slug' => 'pulsestudio-usb-c-condenser-mic',
                'description' => 'Cardioid condenser microphone with internal pop filter, zero-latency headphone monitor, and touch-sensitive mute control.',
                'price' => 119.00,
                'stock' => 3,
                'image_url' => 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&auto=format&fit=crop&q=80',
                'status' => 'active',
            ],
            [
                'name' => 'Solace Wireless Charging Dock 3-in-1',
                'slug' => 'solace-wireless-charging-dock-3-in-1',
                'description' => 'Fast 15W wireless charging station crafted with walnut wood and matte aluminum, powering your phone, earbuds, and watch simultaneously.',
                'price' => 89.95,
                'stock' => 15,
                'image_url' => 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=800&auto=format&fit=crop&q=80',
                'status' => 'active',
            ],
            [
                'name' => 'Apex 4K Curved Ultrawide Display',
                'slug' => 'apex-4k-curved-ultrawide-display',
                'description' => '34-inch 144Hz IPS display with 99% DCI-P3 color reproduction, 90W USB-C power delivery, and built-in KVM switch.',
                'price' => 749.00,
                'stock' => 8,
                'image_url' => 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&auto=format&fit=crop&q=80',
                'status' => 'active',
            ],
        ];

        $createdProducts = [];
        foreach ($productsData as $p) {
            $createdProducts[] = Product::updateOrCreate(['slug' => $p['slug']], $p);
        }

        // 4. Posts
        $postsData = [
            [
                'title' => 'The Future of Spatial Audio in Everyday Listening',
                'slug' => 'the-future-of-spatial-audio-in-everyday-listening',
                'content' => '<p>Spatial audio is transforming how we experience music, films, and video games. By simulating a 360-degree acoustic environment, listeners can pinpoint sound vectors with unprecedented realism.</p><p>In our latest acoustic lab tests, head-tracking algorithms reduced listening fatigue while enhancing immersion by over 40%.</p>',
                'status' => 'published',
                'published_at' => now()->subDays(2),
            ],
            [
                'title' => 'Designing the Ultimate Minimalist Workspace for Focus',
                'slug' => 'designing-the-ultimate-minimalist-workspace-for-focus',
                'content' => '<p>Clutter-free desks lead to clutter-free minds. Discover how ergonomic positioning, cable management conduits, and warm ambient backlighting increase daily output.</p><p>We break down the 5 essential rules every creator should implement in their studio.</p>',
                'status' => 'published',
                'published_at' => now()->subDays(5),
            ],
            [
                'title' => 'Why Titanium Is Taking Over Consumer Electronics',
                'slug' => 'why-titanium-is-taking-over-consumer-electronics',
                'content' => '<p>From aerospace turbines to smartwatches and phone chassis, Grade 5 titanium offers an unmatched strength-to-weight ratio and natural corrosion resistance.</p><p>Here is why high-end product designers are ditching standard plastics and anodized aluminum.</p>',
                'status' => 'published',
                'published_at' => now()->subDays(10),
            ],
        ];

        foreach ($postsData as $post) {
            Post::updateOrCreate(['slug' => $post['slug']], $post);
        }

        // 5. Orders
        $order1 = Order::firstOrCreate(
            ['user_id' => $customer1->id, 'total' => 449.49],
            [
                'status' => Order::STATUS_PENDING,
            ]
        );
        OrderItem::firstOrCreate(['order_id' => $order1->id, 'product_id' => $createdProducts[0]->id], ['quantity' => 1, 'price' => 299.99]);
        OrderItem::firstOrCreate(['order_id' => $order1->id, 'product_id' => $createdProducts[1]->id], ['quantity' => 1, 'price' => 149.50]);

        $order2 = Order::firstOrCreate(
            ['user_id' => $customer2->id, 'total' => 249.00],
            [
                'status' => Order::STATUS_PROCESSING,
            ]
        );
        OrderItem::firstOrCreate(['order_id' => $order2->id, 'product_id' => $createdProducts[2]->id], ['quantity' => 1, 'price' => 249.00]);

        // 6. Discounts & Coupons
        Discount::updateOrCreate(['code' => 'SUMMER20'], [
            'description' => '20% off all audio and workspace hardware',
            'type' => 'percentage',
            'value' => 20.00,
            'min_spend' => 100.00,
            'usage_limit' => 500,
            'used_count' => 84,
            'starts_at' => now()->subDays(7),
            'expires_at' => now()->addDays(30),
            'status' => 'active',
        ]);
        Discount::updateOrCreate(['code' => 'CREATOR50'], [
            'description' => '$50 flat discount for order values over $300',
            'type' => 'fixed',
            'value' => 50.00,
            'min_spend' => 300.00,
            'usage_limit' => 200,
            'used_count' => 41,
            'starts_at' => now()->subDays(3),
            'expires_at' => now()->addDays(14),
            'status' => 'active',
        ]);
        Discount::updateOrCreate(['code' => 'WELCOME10'], [
            'description' => '10% welcome discount for new customer registrations',
            'type' => 'percentage',
            'value' => 10.00,
            'min_spend' => 50.00,
            'usage_limit' => 1000,
            'used_count' => 192,
            'starts_at' => now()->subDays(30),
            'expires_at' => now()->addDays(180),
            'status' => 'active',
        ]);

        // 7. Support & Return RMA Tickets
        SupportTicket::updateOrCreate(['subject' => 'RMA Request: AeroSound Pro cushion fit replacement'], [
            'order_id' => $order1->id,
            'user_id' => $customer1->id,
            'customer_name' => 'Alex Johnson',
            'customer_email' => 'customer1@example.com',
            'type' => 'return_rma',
            'message' => 'The headphones sound phenomenal, but I would like to exchange for the memory-foam XL ear-cups.',
            'status' => 'open',
            'priority' => 'high',
            'refund_amount' => null,
            'admin_response' => 'RMA prepaid return label generated (#RMA-9024).',
        ]);
        SupportTicket::updateOrCreate(['subject' => 'Billing Inquiry: Applied coupon retroactively'], [
            'order_id' => $order2->id,
            'user_id' => $customer2->id,
            'customer_name' => 'Sarah Connor',
            'customer_email' => 'customer2@example.com',
            'type' => 'refund',
            'message' => 'Forgot to enter promo code WELCOME10 at checkout. Can the $24.90 difference be refunded to my card?',
            'status' => 'resolved',
            'priority' => 'medium',
            'refund_amount' => 24.90,
            'admin_response' => 'Refund of $24.90 processed back to credit card ending in 4242.',
        ]);

        // 8. Suppliers
        $sup1 = Supplier::updateOrCreate(['name' => 'Apex Acoustics Precision Ltd'], [
            'contact_person' => 'David Vance',
            'email' => 'david@apexacoustics.com',
            'phone' => '+1 (555) 382-9011',
            'lead_time_days' => 5,
            'address' => '742 Silicon Parkway, San Jose, CA',
            'status' => 'active',
        ]);
        $sup2 = Supplier::updateOrCreate(['name' => 'Titan Forge CNC Machining'], [
            'contact_person' => 'Elena Rostova',
            'email' => 'elena@titanforge.io',
            'phone' => '+1 (555) 714-2900',
            'lead_time_days' => 10,
            'address' => '108 Industrial Blvd, Austin, TX',
            'status' => 'active',
        ]);

        // Purchase Orders
        PurchaseOrder::updateOrCreate(['po_number' => 'PO-2026-001'], [
            'supplier_id' => $sup1->id,
            'product_id' => $createdProducts[0]->id, // AeroSound
            'quantity' => 50,
            'unit_cost' => 140.00,
            'total_cost' => 7000.00,
            'status' => 'ordered',
            'expected_delivery' => now()->addDays(4)->toDateString(),
            'notes' => 'Q3 bulk restocking for wireless headphones line.',
        ]);
        PurchaseOrder::updateOrCreate(['po_number' => 'PO-2026-002'], [
            'supplier_id' => $sup2->id,
            'product_id' => $createdProducts[2]->id, // Chronos Watch (low stock)
            'quantity' => 30,
            'unit_cost' => 110.00,
            'total_cost' => 3300.00,
            'status' => 'draft',
            'expected_delivery' => now()->addDays(12)->toDateString(),
            'notes' => 'Urgent restock due to inventory below threshold.',
        ]);

        // 9. SEO & Metadata + Redirects
        SeoMetadata::updateOrCreate(['route_or_slug' => 'home'], [
            'meta_title' => 'NovaStore | Premium Acoustics & Creator Gear',
            'meta_description' => 'Flagship noise-cancelling headphones, custom mechanical keyboards, 4K webcams, and minimalist workspace electronics.',
            'meta_keywords' => 'headphones, mechanical keyboard, webcam, workspace, titanium smartwatch',
            'og_image' => 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200',
            'canonical_url' => 'https://novastore.io/',
        ]);
        SeoMetadata::updateOrCreate(['route_or_slug' => 'shop'], [
            'meta_title' => 'Shop All Hardware Catalogue | NovaStore',
            'meta_description' => 'Browse our complete catalog of audio hardware, mechanical keyboards, and precision desk accessories with 2-year warranty.',
            'meta_keywords' => 'shop electronics, buy audio gear, creator gear store',
            'og_image' => 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200',
            'canonical_url' => 'https://novastore.io/shop',
        ]);

        UrlRedirect::updateOrCreate(['source_path' => '/legacy-catalog'], [
            'target_path' => '/shop',
            'status_code' => 301,
            'is_active' => true,
            'hits_count' => 142,
        ]);
        UrlRedirect::updateOrCreate(['source_path' => '/blog/audio-v2'], [
            'target_path' => '/#news',
            'status_code' => 302,
            'is_active' => true,
            'hits_count' => 59,
        ]);

        // 10. Custom Roles & RBAC
        CustomRole::updateOrCreate(['slug' => 'fulfillment_manager'], [
            'name' => 'Fulfillment Manager',
            'description' => 'Full control over order pipelines, customer RMAs, and warehouse supplier restocking.',
            'permissions' => [
                'view_analytics' => true,
                'manage_products' => true,
                'manage_orders' => true,
                'manage_customers' => true,
                'manage_discounts' => false,
                'manage_seo' => false,
                'manage_staff' => false,
                'manage_settings' => false,
                'manage_system' => false,
            ],
        ]);
        CustomRole::updateOrCreate(['slug' => 'content_editor'], [
            'name' => 'Content & SEO Editor',
            'description' => 'Manages engineering blog publications, promotional banners, and SEO metadata.',
            'permissions' => [
                'view_analytics' => false,
                'manage_products' => false,
                'manage_orders' => false,
                'manage_customers' => false,
                'manage_discounts' => true,
                'manage_seo' => true,
                'manage_staff' => false,
                'manage_settings' => false,
                'manage_system' => false,
            ],
        ]);
        CustomRole::updateOrCreate(['slug' => 'customer_support'], [
            'name' => 'Customer Support Lead',
            'description' => 'Handles customer tickets, RMA returns, and processes refund adjustments.',
            'permissions' => [
                'view_analytics' => false,
                'manage_products' => false,
                'manage_orders' => true,
                'manage_customers' => true,
                'manage_discounts' => false,
                'manage_seo' => false,
                'manage_staff' => false,
                'manage_settings' => false,
                'manage_system' => false,
            ],
        ]);

        // 11. Initial Audit Logs
        AuditLog::create([
            'user_id' => $admin->id,
            'user_name' => 'Admin User',
            'module' => 'System',
            'action' => 'Database Migrations Executed',
            'details' => 'Executed SQL Server schema upgrade with 4 new operational modules.',
            'ip_address' => '127.0.0.1',
        ]);
        AuditLog::create([
            'user_id' => $admin->id,
            'user_name' => 'Admin User',
            'module' => 'Marketing',
            'action' => 'Coupon Generated',
            'details' => 'Created SUMMER20 discount campaign for 20% off orders > $100.',
            'ip_address' => '127.0.0.1',
        ]);
        AuditLog::create([
            'user_id' => $staff->id,
            'user_name' => 'Staff Member',
            'module' => 'Orders',
            'action' => 'Order Status Updated',
            'details' => 'Advanced Order #2 to "processing" fulfillment stage.',
            'ip_address' => '127.0.0.1',
        ]);
    }
}
