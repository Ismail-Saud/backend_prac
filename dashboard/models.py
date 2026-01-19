# from django.db import models

# class Product(models.Model):
#     product_id = models.AutoField(primary_key=True)
#     name = models.CharField(max_length=255)
#     description = models.TextField()
#     price = models.DecimalField(max_digits=10, decimal_places=2)
#     stock = models.IntegerField()
#     created_at = models.DateTimeField(auto_now_add=True)
#     updated_at = models.DateTimeField(auto_now=True)

#     def __str__(self):
#         return self.name

from django.db import models

# ---------------------------
# 1️⃣ Category Table
# ---------------------------
class Category(models.Model):
    name = models.CharField(max_length=100)       # Name of category (e.g., Men, Women, Kids)
    description = models.TextField(blank=True)    # Optional description

    def __str__(self):
        return self.name

# ---------------------------
# 2️⃣ Collection / Subcategory Table
# ---------------------------
class Collection(models.Model):
    name = models.CharField(max_length=100)           # Collection name (e.g., Shirts, Pants)
    category = models.ForeignKey(
        Category, 
        on_delete=models.CASCADE,                     # If category is deleted, delete collections
        related_name='collections'
    )

    def __str__(self):
        return f"{self.name} ({self.category.name})"

# ---------------------------
# 3️⃣ Product Table
# ---------------------------
class Product(models.Model):
    name = models.CharField(max_length=150)          # Product name
    price = models.DecimalField(max_digits=10, decimal_places=2)
    stock = models.PositiveIntegerField()            # Quantity available
    description = models.TextField(blank=True)
    image = models.ImageField(upload_to='products/', blank=True, null=True)
    rating = models.FloatField(default=0)            # Average rating
    collection = models.ForeignKey(
        Collection, 
        on_delete=models.SET_NULL,                  # Keep product even if collection is deleted
        null=True,
        related_name='products'
    )

    def __str__(self):
        return self.name

# ---------------------------
# 4️⃣ Customer Table
# ---------------------------
class Customer(models.Model):
    name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=15, blank=True)
    address = models.TextField(blank=True)

    def __str__(self):
        return self.name

# ---------------------------
# 5️⃣ Cart Table
# ---------------------------
class Cart(models.Model):
    customer = models.OneToOneField(
        Customer, 
        on_delete=models.CASCADE,   # If customer deleted, cart deleted
        related_name='cart'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Cart of {self.customer.name}"

# ---------------------------
# 6️⃣ CartItem Table
# ---------------------------
class CartItem(models.Model):
    cart = models.ForeignKey(
        Cart, 
        on_delete=models.CASCADE, 
        related_name='items'
    )
    product = models.ForeignKey(
        Product, 
        on_delete=models.CASCADE
    )
    quantity = models.PositiveIntegerField(default=1)

    def __str__(self):
        return f"{self.quantity} x {self.product.name}"

# ---------------------------
# 7️⃣ Order Table
# ---------------------------
class Order(models.Model):
    STATUS_CHOICES = (
        ('Pending', 'Pending'),
        ('Shipped', 'Shipped'),
        ('Delivered', 'Delivered'),
        ('Cancelled', 'Cancelled'),
    )

    customer = models.ForeignKey(
        Customer, 
        on_delete=models.CASCADE,
        related_name='orders'
    )
    total_price = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Pending')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Order #{self.id} by {self.customer.name}"

# ---------------------------
# 8️⃣ OrderItem Table
# ---------------------------
class OrderItem(models.Model):
    order = models.ForeignKey(
        Order, 
        on_delete=models.CASCADE, 
        related_name='items'
    )
    product = models.ForeignKey(
        Product, 
        on_delete=models.SET_NULL, 
        null=True
    )
    quantity = models.PositiveIntegerField(default=1)
    price = models.DecimalField(max_digits=10, decimal_places=2)  # Price at time of order

    def __str__(self):
        return f"{self.quantity} x {self.product.name if self.product else 'Deleted Product'}"
