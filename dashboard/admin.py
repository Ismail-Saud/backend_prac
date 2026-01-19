from django.contrib import admin
from .models import Category, Collection, Product, Customer, Cart, Order

# Register your models here.
admin.site.register(Category)
admin.site.register(Collection)
admin.site.register(Product)
admin.site.register(Customer)
admin.site.register(Cart)
admin.site.register(Order)
