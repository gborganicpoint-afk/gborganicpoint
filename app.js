<!DOCTYPE html>
<html lang="ur">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>گلگت بلتستان آرگینک پوائنٹ</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 0;
            background-color: #f4f4f4;
        }

        /* Header Style */
        header {
            background-color: #17452f;
            color: white;
            padding: 15px 20px;
            text-align: center;
        }

        /* Products Container (Yahan JS data dalega) */
        #products-container {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            gap: 20px;
            padding: 20px;
        }

        /* Product Card Design */
        .product-card {
            background-color: #fff;
            border: 1px solid #ddd;
            border-radius: 10px;
            padding: 20px;
            width: 300px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .product-image {
            width: 100%;
            height: 200px;
            object-fit: cover;
            border-radius: 10px;
        }

        .product-name {
            font-size: 18px;
            font-weight: bold;
            margin-top: 10px;
            color: #333;
        }

        .product-description {
            font-size: 14px;
            color: #666;
            margin-top: 10px;
            direction: rtl;
            text-align: right;
        }

        .product-prices {
            font-size: 16px;
            font-weight: bold;
            margin-top: 10px;
            color: #17452f;
        }

        /* Happy Customer Sticker */
        .happy-customer-sticker {
            position: fixed;
            bottom: 20px;
            right: 20px;
            background-color: #fff;
            border: 1px solid #ddd;
            border-radius: 10px;
            padding: 10px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
            font-weight: bold;
        }
    </style>
</head>
<body>

    <!-- Header Section -->
    <header>
        <h1>GILGIT BALTISTAN ORGANIC POINT</h1>
    </header>

    <!-- Products Section -->
    <div id="products-container"></div>

    <!-- Happy Customer Sticker -->
    <div class="happy-customer-sticker">
        ⭐ 1000+ Happy Customers!
    </div>

    <!-- JavaScript File Link -->
    <script src="app.js"></script>
</body>
</html>
