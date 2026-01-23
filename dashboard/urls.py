from django.urls import path
from .views import *

urlpatterns = [
    path('categories/', CategoryListCreateView.as_view()),
    path('categories/<int:pk>/', CategoryDetailView.as_view()),

    path('collections/', CollectionListCreateView.as_view()),
    path('collections/<int:pk>/', CollectionDetailView.as_view()),

    path('products/', ProductListCreateView.as_view()),
    path('products/<int:pk>/', ProductDetailView.as_view()),
    path('products/by-collection/<int:collection_id>/', ProductByCollectionView.as_view()),

    path('carts/', CartListCreateView.as_view()),
    path('carts/<int:pk>/', CartDetailView.as_view()),
    path('carts/<int:cart_id>/items/', CartItemsView.as_view()),

    path('orders/', OrderListCreateView.as_view()),
    path('orders/<int:pk>/', OrderDetailView.as_view()),
    path('orders/<int:order_id>/items/', OrderItemsView.as_view()),
]
