-- ==========================================
-- Reset tables before inserting test data
-- This clears old data and resets identity IDs
-- ==========================================

TRUNCATE TABLE 
order_status_history,
notifications,
reviews,
payments,
order_items,
orders,
wishlist_items,
cart_items,
carts,
delivery_profiles,
addresses,
product_images,
products,
brands,
categories,
users
RESTART IDENTITY CASCADE;

/*insert products*/

-- 1. Insert the brand 'Loco' (uses your existing logo in frontend/public/images/)
INSERT INTO brands (brand_name, logo_url)
VALUES ('Loco', '/images/loco-logo.png')
ON CONFLICT (brand_name) DO NOTHING;

-- 1. Insert the brand 'Loco' (uses your existing logo in frontend/public/images/)
INSERT INTO brands (brand_name, logo_url)
VALUES ('Loco', '/images/loco-logo.png')
ON CONFLICT (brand_name) DO NOTHING;

-- 2. Insert the 8 Loco sneaker products
INSERT INTO products (
    sku,
    name,
    description,
    price,
    stock_quantity,
    status,
    category_id,
    brand_id
)
VALUES
    (
        'LOCO-SNK-001',
        'Loco Heritage Woven Low - Black & Sand',
        'Handwoven geometric textile upper in black, white, red, and yellow with tan corduroy accents and a gum rubber sole.',
        189.00,
        25,
        'ACTIVE',
        (SELECT category_id FROM categories ORDER BY category_id LIMIT 1),
        (SELECT brand_id FROM brands WHERE brand_name = 'Loco')
    ),
    (
        'LOCO-SNK-002',
        'Loco Velvet Suede Low - Triple Black',
        'Minimalist matte black suede low-top sneakers with wide braided laces, white midsole, and embroidered geometric heel emblem.',
        169.00,
        30,
        'ACTIVE',
        (SELECT category_id FROM categories ORDER BY category_id LIMIT 1),
        (SELECT brand_id FROM brands WHERE brand_name = 'Loco')
    ),
    (
        'LOCO-SNK-003',
        'Loco Kilim Stripe Low - Crimson & Forest',
        'Vibrant crimson, forest green, black, and white traditional kilim-patterned upper paired with crisp white laces and a black outsole.',
        179.00,
        20,
        'ACTIVE',
        (SELECT category_id FROM categories ORDER BY category_id LIMIT 1),
        (SELECT brand_id FROM brands WHERE brand_name = 'Loco')
    ),
    (
        'LOCO-SNK-004',
        'Loco Heritage Woven Low - Studio Edition',
        'Collector edition woven low-top featuring earthy tan trim, geometric diamond motifs, and cushioned white-and-gum cupsole.',
        195.00,
        15,
        'ACTIVE',
        (SELECT category_id FROM categories ORDER BY category_id LIMIT 1),
        (SELECT brand_id FROM brands WHERE brand_name = 'Loco')
    ),
    (
        'LOCO-SNK-005',
        'Loco Berber Weave Low - Indigo & Cream',
        'Deep indigo and cream woven canvas low-tops inspired by North African textile artistry with reinforced heel counters.',
        175.00,
        22,
        'ACTIVE',
        (SELECT category_id FROM categories ORDER BY category_id LIMIT 1),
        (SELECT brand_id FROM brands WHERE brand_name = 'Loco')
    ),
    (
        'LOCO-SNK-006',
        'Loco Suede Classic - Charcoal & Gum',
        'Soft charcoal suede uppers with tonal stitching, padded collar, and a vintage gum rubber outsole for everyday wear.',
        165.00,
        28,
        'ACTIVE',
        (SELECT category_id FROM categories ORDER BY category_id LIMIT 1),
        (SELECT brand_id FROM brands WHERE brand_name = 'Loco')
    ),
    (
        'LOCO-SNK-007',
        'Loco Mosaic Low - Ochre & Terracotta',
        'Warm ochre, terracotta, and charcoal patterned upper crafted for standout street style on a clean white cupsole.',
        185.00,
        18,
        'ACTIVE',
        (SELECT category_id FROM categories ORDER BY category_id LIMIT 1),
        (SELECT brand_id FROM brands WHERE brand_name = 'Loco')
    ),
    (
        'LOCO-SNK-008',
        'Loco Nomad Low - Olive & Sand',
        'Olive woven fabric blended with sand suede overlays and wide cotton laces for a balanced, heritage-meets-modern silhouette.',
        179.00,
        24,
        'ACTIVE',
        (SELECT category_id FROM categories ORDER BY category_id LIMIT 1),
        (SELECT brand_id FROM brands WHERE brand_name = 'Loco')
    );

/*all product images in public*/


INSERT INTO product_images (product_id, image_url, is_primary)
VALUES
    (
        (SELECT product_id FROM products WHERE sku = 'LOCO-SNK-001'),
        '/uploads/products/loco-heritage-woven-black-sand.jpeg',
        TRUE
    ),
    (
        (SELECT product_id FROM products WHERE sku = 'LOCO-SNK-002'),
        '/uploads/products/loco-velvet-suede-black.jpeg',
        TRUE
    ),
    (
        (SELECT product_id FROM products WHERE sku = 'LOCO-SNK-003'),
        '/uploads/products/loco-kilim-stripe-crimson.jpeg',
        TRUE
    ),
    (
        (SELECT product_id FROM products WHERE sku = 'LOCO-SNK-004'),
        '/uploads/products/loco-heritage-woven-studio.jpeg',
        TRUE
    ),
    (
        (SELECT product_id FROM products WHERE sku = 'LOCO-SNK-005'),
        '/uploads/products/loco-berber-weave-indigo.jpeg',
        TRUE
    ),
    (
        (SELECT product_id FROM products WHERE sku = 'LOCO-SNK-006'),
        '/uploads/products/loco-suede-charcoal-gum.jpeg',
        TRUE
    ),
    (
        (SELECT product_id FROM products WHERE sku = 'LOCO-SNK-007'),
        '/uploads/products/loco-mosaic-ochre-terracotta.jpeg',
        TRUE
    ),
    (
        (SELECT product_id FROM products WHERE sku = 'LOCO-SNK-008'),
        '/uploads/products/loco-nomad-olive-sand.jpeg',
        TRUE
    );