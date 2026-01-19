from rest_framework import viewsets, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Category, Collection, Product, Customer, Cart, CartItem, Order, OrderItem
from .serializers import (
    CategorySerializer, CollectionSerializer, ProductSerializer,
    CartSerializer, CartItemSerializer, OrderSerializer, OrderItemSerializer
)

# ---------------------------
# 1️⃣ Category View
# ---------------------------
class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer

# ---------------------------
# 2️⃣ Collection View
# ---------------------------
class CollectionViewSet(viewsets.ModelViewSet):
    queryset = Collection.objects.all()
    serializer_class = CollectionSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ['category__name']  # can filter by category name

# ---------------------------
# 3️⃣ Product View
# ---------------------------
class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ['name', 'collection__name', 'collection__category__name']

# Get products by collection
    @action(detail=False, url_path='by-collection/(?P<collection_id>[^/.]+)')
    def by_collection(self, request, collection_id=None):
        products = Product.objects.filter(collection_id=collection_id)
        serializer = self.get_serializer(products, many=True)
        return Response(serializer.data)

# ---------------------------
# 4️⃣ Cart View
# ---------------------------
class CartViewSet(viewsets.ModelViewSet):
    queryset = Cart.objects.all()
    serializer_class = CartSerializer

    # Get cart items for a specific cart
    @action(detail=True, methods=['get'])
    def items(self, request, pk=None):
        cart = self.get_object()
        items = cart.items.all()
        serializer = CartItemSerializer(items, many=True)
        return Response(serializer.data)

# ---------------------------
# 5️⃣ Order View
# ---------------------------
class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer

    # Get all items of an order
    @action(detail=True, methods=['get'])
    def items(self, request, pk=None):
        order = self.get_object()
        items = order.items.all()
        serializer = OrderItemSerializer(items, many=True)
        return Response(serializer.data)
