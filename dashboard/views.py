from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework import generics as GenericAPIView
from rest_framework.filters import SearchFilter
from .models import Category, Collection, Product, Customer, Cart, CartItem, Order, OrderItem
from .serializers import CategorySerializer, CollectionSerializer, ProductSerializer, CartSerializer, CartItemSerializer, OrderSerializer, OrderItemSerializer



# Category View
class CategoryListCreateView(GenericAPIView.ListCreateAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer

class CategoryDetailView(GenericAPIView.RetrieveUpdateDestroyAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer


# Collection View
class CollectionListCreateView(GenericAPIView.ListCreateAPIView):
    queryset = Collection.objects.all()
    serializer_class = CollectionSerializer
    filter_backends = [SearchFilter]
    search_fields = ['category__name']

class CollectionDetailView(GenericAPIView.RetrieveUpdateDestroyAPIView):
    queryset = Collection.objects.all()
    serializer_class = CollectionSerializer



# Product View

class ProductListCreateView(GenericAPIView.ListCreateAPIView):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    filter_backends = [SearchFilter]
    search_fields = ['name', 'collection__name', 'collection__category__name']

class ProductDetailView(GenericAPIView.RetrieveUpdateDestroyAPIView):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    
class ProductByCollectionView(GenericAPIView.ListAPIView):
    serializer_class = ProductSerializer
    def get_queryset(self):
        return Product.objects.filter(collection_id=self.kwargs['collection_id'])

# Cart View

class CartListCreateView(GenericAPIView.ListCreateAPIView):
    queryset = Cart.objects.all()
    serializer_class = CartSerializer

class CartDetailView(GenericAPIView.RetrieveUpdateDestroyAPIView):
    queryset = Cart.objects.all()
    serializer_class = CartSerializer

class CartItemsView(GenericAPIView.ListAPIView):
    serializer_class = CartItemSerializer

    def get_queryset(self):
        return CartItem.objects.filter(cart_id=self.kwargs['cart_id'])


# Order View

class OrderListCreateView(GenericAPIView.ListCreateAPIView):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer

class OrderDetailView(GenericAPIView.RetrieveUpdateDestroyAPIView):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer
    
class OrderItemsView(GenericAPIView.ListAPIView):
    serializer_class = OrderItemSerializer
    def get_queryset(self):
        return OrderItem.objects.filter(order_id=self.kwargs['order_id'])