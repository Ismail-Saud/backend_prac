from rest_framework import serializers
from .models import (
    Category, Collection, Product,
    Customer, Cart, CartItem,
    Order, OrderItem
)

# ---------------------------
# 1️⃣ Category Serializer
# ---------------------------
class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'description']

# ---------------------------
# 2️⃣ Collection Serializer
# ---------------------------
class CollectionSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)  # Nested view of category

    class Meta:
        model = Collection
        fields = ['id', 'name', 'category']

# ---------------------------
# 3️⃣ Product Serializer
# ---------------------------
class ProductSerializer(serializers.ModelSerializer):
    collection = CollectionSerializer(read_only=True)  # Nested collection info
    class Meta:
        model = Product
        fields = ['id', 'name', 'price', 'stock', 'description', 'image', 'rating', 'collection']

# ---------------------------
# 4️⃣ Customer Serializer
# ---------------------------
class CustomerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Customer
        fields = ['id', 'name', 'email', 'phone', 'address']

# ---------------------------
# 5️⃣ CartItem Serializer
# ---------------------------
class CartItemSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)

    class Meta:
        model = CartItem
        fields = ['id', 'product', 'quantity']

# ---------------------------
# 6️⃣ Cart Serializer
# ---------------------------
class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)  # Nested items

    class Meta:
        model = Cart
        fields = ['id', 'customer', 'created_at', 'items']

# ---------------------------
# 7️⃣ OrderItem Serializer
# ---------------------------
class OrderItemSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)

    class Meta:
        model = OrderItem
        fields = ['id', 'product', 'quantity', 'price']

# ---------------------------
# 8️⃣ Order Serializer
# ---------------------------
class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)  # Nested order items

    class Meta:
        model = Order
        fields = ['id', 'customer', 'total_price', 'status', 'created_at', 'items']
