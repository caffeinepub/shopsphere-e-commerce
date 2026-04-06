import Map "mo:core/Map";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Float "mo:core/Float";
import Int "mo:core/Int";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  // Initialize access control
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User profiles for the authorization system
  public type UserProfile = {
    username : Text;
    email : Text;
  };

  let userProfilesMap = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfilesMap.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfilesMap.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfilesMap.add(caller, profile);
  };

  // E-commerce data models
  public type User = {
    id : Nat;
    name : Text;
    email : Text;
    passwordHash : Text;
    role : Text;
    createdAt : Int;
  };

  public type Product = {
    id : Nat;
    name : Text;
    price : Float;
    description : Text;
    imageUrl : Text;
    category : Text;
    stock : Nat;
  };

  public type OrderItem = {
    productId : Nat;
    quantity : Nat;
    price : Float;
  };

  public type ShippingAddress = {
    name : Text;
    address : Text;
    city : Text;
    pincode : Text;
  };

  public type Order = {
    id : Nat;
    userId : Nat;
    items : [OrderItem];
    totalPrice : Float;
    status : Text;
    shippingAddress : ShippingAddress;
    createdAt : Int;
  };

  public type Result<T> = {
    #ok : T;
    #err : Text;
  };

  // Persistent storage (persisted via --default-persistent-actors)
  var nextUserId : Nat = 1;
  var nextProductId : Nat = 1;
  var nextOrderId : Nat = 1;

  let users = Map.empty<Nat, User>();
  let usersByEmail = Map.empty<Text, Nat>();
  let products = Map.empty<Nat, Product>();
  let orders = Map.empty<Nat, Order>();

  // Simple password comparison for development and testnets
  func hashPassword(password : Text) : Text {
    password;
  };

  // Helper to find user by email
  func findUserByEmail(email : Text) : ?User {
    switch (usersByEmail.get(email)) {
      case (?userId) { users.get(userId) };
      case (null) { null };
    };
  };

  // Helper to check if user is admin by email
  func isAdminByEmail(email : Text) : Bool {
    switch (findUserByEmail(email)) {
      case (?user) { user.role == "admin" };
      case (null) { false };
    };
  };

  // Initialize with seed data
  func init() {
    // Create admin user
    let adminUser : User = {
      id = nextUserId;
      name = "Admin";
      email = "admin@shopsphere.com";
      passwordHash = hashPassword("admin123");
      role = "admin";
      createdAt = Time.now();
    };
    users.add(nextUserId, adminUser);
    usersByEmail.add("admin@shopsphere.com", nextUserId);
    nextUserId += 1;

    // Create sample products
    let sampleProducts : [Product] = [
      {
        id = 1;
        name = "iPhone 14";
        price = 79999.0;
        description = "Apple's flagship smartphone with A15 Bionic chip, 48MP camera, and all-day battery life.";
        imageUrl = "/assets/generated/iphone14.dim_400x400.png";
        category = "Electronics";
        stock = 20;
      },
      {
        id = 2;
        name = "Wireless Headphones";
        price = 2999.0;
        description = "Premium over-ear headphones with active noise cancellation and 30-hour battery.";
        imageUrl = "/assets/generated/wireless-headphones.dim_400x400.png";
        category = "Electronics";
        stock = 35;
      },
      {
        id = 3;
        name = "Smart Watch";
        price = 3999.0;
        description = "Feature-rich smartwatch with health tracking, GPS, and 7-day battery life.";
        imageUrl = "/assets/generated/smart-watch.dim_400x400.png";
        category = "Electronics";
        stock = 25;
      },
      {
        id = 4;
        name = "Bluetooth Speaker";
        price = 1499.0;
        description = "Portable waterproof Bluetooth speaker with 360-degree sound and 12-hour playtime.";
        imageUrl = "/assets/generated/bluetooth-speaker.dim_400x400.png";
        category = "Electronics";
        stock = 40;
      },
      {
        id = 5;
        name = "Men's Casual Shirt";
        price = 1199.0;
        description = "Breathable cotton casual shirt perfect for everyday wear. Available in multiple colours.";
        imageUrl = "/assets/generated/mens-casual-shirt.dim_400x400.png";
        category = "Fashion";
        stock = 80;
      },
      {
        id = 6;
        name = "Sneakers";
        price = 2499.0;
        description = "Lightweight and comfortable sneakers with cushioned sole, ideal for daily use.";
        imageUrl = "/assets/generated/sneakers.dim_400x400.png";
        category = "Fashion";
        stock = 50;
      },
      {
        id = 7;
        name = "Women's Floral Dress";
        price = 1799.0;
        description = "Elegant floral-print dress in soft pastel tones, perfect for casual and semi-formal occasions.";
        imageUrl = "/assets/generated/womens-dress.dim_400x400.png";
        category = "Fashion";
        stock = 60;
      },
      {
        id = 8;
        name = "Women's Handbag";
        price = 1999.0;
        description = "Structured leather tote bag with spacious interior and premium finish.";
        imageUrl = "/assets/generated/womens-handbag.dim_400x400.png";
        category = "Accessories";
        stock = 30;
      },
      {
        id = 9;
        name = "Sunglasses";
        price = 999.0;
        description = "UV400 protection wayfarer sunglasses with polarised lenses and durable frame.";
        imageUrl = "/assets/generated/sunglasses.dim_400x400.png";
        category = "Accessories";
        stock = 70;
      },
      {
        id = 10;
        name = "Backpack";
        price = 1299.0;
        description = "Durable multi-compartment backpack with padded laptop sleeve and water-resistant fabric.";
        imageUrl = "/assets/generated/backpack.dim_400x400.png";
        category = "Accessories";
        stock = 45;
      },
      {
        id = 11;
        name = "Laptop Bag";
        price = 1699.0;
        description = "Slim leather laptop bag fits up to 15-inch laptops, with organiser pockets.";
        imageUrl = "/assets/generated/laptop-bag.dim_400x400.png";
        category = "Accessories";
        stock = 25;
      },
      {
        id = 12;
        name = "Table Lamp";
        price = 899.0;
        description = "Minimalist desk lamp with adjustable brightness and warm LED light. Energy efficient.";
        imageUrl = "/assets/generated/table-lamp.dim_400x400.png";
        category = "Home & Living";
        stock = 55;
      },
      {
        id = 13;
        name = "Wall Clock";
        price = 699.0;
        description = "Modern minimalist wall clock with gold frame, silent movement, and easy installation.";
        imageUrl = "/assets/generated/wall-clock.dim_400x400.png";
        category = "Home & Living";
        stock = 65;
      },
      {
        id = 14;
        name = "Bedsheet Set";
        price = 1599.0;
        description = "300-thread count cotton bedsheet set including flat sheet, fitted sheet, and 2 pillowcases.";
        imageUrl = "/assets/generated/bedsheet-set.dim_400x400.png";
        category = "Home & Living";
        stock = 90;
      },
      {
        id = 15;
        name = "Decorative Throw Pillow";
        price = 599.0;
        description = "Soft geometric-print throw pillow to add colour and style to any living space.";
        imageUrl = "/assets/generated/throw-pillow.dim_400x400.png";
        category = "Home & Living";
        stock = 100;
      },
    ];

    for (product in sampleProducts.values()) {
      products.add(product.id, product);
    };
    nextProductId := 16;
  };

  // Seed data only if products are empty (first deploy or after state wipe)
  if (products.isEmpty()) {
    init();
  };

  // User registration
  public shared func register(name : Text, email : Text, password : Text) : async Result<Nat> {
    switch (findUserByEmail(email)) {
      case (?_) { return #err("Email already registered") };
      case (null) {};
    };

    let newUser : User = {
      id = nextUserId;
      name;
      email;
      passwordHash = hashPassword(password);
      role = "user";
      createdAt = Time.now();
    };

    users.add(nextUserId, newUser);
    usersByEmail.add(email, nextUserId);
    let userId = nextUserId;
    nextUserId += 1;

    #ok(userId);
  };

  // User login
  public type LoginResult = {
    id : Nat;
    name : Text;
    email : Text;
    role : Text;
  };

  public shared func login(email : Text, password : Text) : async Result<LoginResult> {
    switch (findUserByEmail(email)) {
      case (?user) {
        if (user.passwordHash == hashPassword(password)) {
          #ok({
            id = user.id;
            name = user.name;
            email = user.email;
            role = user.role;
          });
        } else {
          #err("Invalid credentials");
        };
      };
      case (null) {
        #err("User not found");
      };
    };
  };

  // Get all products (public, no auth required)
  public query func getProducts() : async [Product] {
    products.values().toArray();
  };

  // Get single product (public, no auth required)
  public query func getProduct(id : Nat) : async ?Product {
    products.get(id);
  };

  // Add product (admin only)
  public shared func addProduct(
    name : Text,
    price : Float,
    description : Text,
    imageUrl : Text,
    category : Text,
    stock : Nat,
    callerEmail : Text,
  ) : async Result<Nat> {
    if (not isAdminByEmail(callerEmail)) {
      return #err("Unauthorized: Admin access required");
    };

    let newProduct : Product = {
      id = nextProductId;
      name;
      price;
      description;
      imageUrl;
      category;
      stock;
    };

    products.add(nextProductId, newProduct);
    let productId = nextProductId;
    nextProductId += 1;

    #ok(productId);
  };

  // Update product (admin only)
  public shared func updateProduct(
    id : Nat,
    name : Text,
    price : Float,
    description : Text,
    imageUrl : Text,
    category : Text,
    stock : Nat,
    callerEmail : Text,
  ) : async Result<Text> {
    if (not isAdminByEmail(callerEmail)) {
      return #err("Unauthorized: Admin access required");
    };

    switch (products.get(id)) {
      case (?_) {
        let updatedProduct : Product = {
          id;
          name;
          price;
          description;
          imageUrl;
          category;
          stock;
        };
        products.add(id, updatedProduct);
        #ok("Product updated successfully");
      };
      case (null) {
        #err("Product not found");
      };
    };
  };

  // Delete product (admin only)
  public shared func deleteProduct(id : Nat, callerEmail : Text) : async Result<Text> {
    if (not isAdminByEmail(callerEmail)) {
      return #err("Unauthorized: Admin access required");
    };

    switch (products.get(id)) {
      case (?_) {
        products.remove(id);
        #ok("Product deleted successfully");
      };
      case (null) {
        #err("Product not found");
      };
    };
  };

  // Place order (authenticated users)
  public shared func placeOrder(
    userId : Nat,
    items : [OrderItem],
    shippingAddress : ShippingAddress,
  ) : async Result<Nat> {
    switch (users.get(userId)) {
      case (null) { return #err("User not found") };
      case (?_) {};
    };

    var totalPrice : Float = 0.0;
    for (item in items.values()) {
      switch (products.get(item.productId)) {
        case (?product) {
          if (product.stock < item.quantity) {
            return #err("Insufficient stock for product: " # product.name);
          };
          totalPrice += item.price * item.quantity.toFloat();
        };
        case (null) {
          return #err("Product not found: " # item.productId.toText());
        };
      };
    };

    // Update stock
    for (item in items.values()) {
      switch (products.get(item.productId)) {
        case (?product) {
          let updatedProduct : Product = {
            id = product.id;
            name = product.name;
            price = product.price;
            description = product.description;
            imageUrl = product.imageUrl;
            category = product.category;
            stock = product.stock - item.quantity;
          };
          products.add(product.id, updatedProduct);
        };
        case (null) {};
      };
    };

    let newOrder : Order = {
      id = nextOrderId;
      userId;
      items;
      totalPrice;
      status = "pending";
      shippingAddress;
      createdAt = Time.now();
    };

    orders.add(nextOrderId, newOrder);
    let orderId = nextOrderId;
    nextOrderId += 1;

    #ok(orderId);
  };

  // Get user orders
  public query func getUserOrders(userId : Nat) : async [Order] {
    let userOrders = orders.values().filter(
      func(order) { order.userId == userId }
    ).toArray();
    userOrders;
  };

  // Get all orders (admin only)
  public shared func getAllOrders(callerEmail : Text) : async Result<[Order]> {
    if (not isAdminByEmail(callerEmail)) {
      return #err("Unauthorized: Admin access required");
    };

    #ok(orders.values().toArray());
  };

  // Update order status (admin only)
  public shared func updateOrderStatus(
    orderId : Nat,
    status : Text,
    callerEmail : Text,
  ) : async Result<Text> {
    if (not isAdminByEmail(callerEmail)) {
      return #err("Unauthorized: Admin access required");
    };

    switch (orders.get(orderId)) {
      case (?order) {
        let updatedOrder : Order = {
          id = order.id;
          userId = order.userId;
          items = order.items;
          totalPrice = order.totalPrice;
          status;
          shippingAddress = order.shippingAddress;
          createdAt = order.createdAt;
        };
        orders.add(orderId, updatedOrder);
        #ok("Order status updated successfully");
      };
      case (null) {
        #err("Order not found");
      };
    };
  };

  // Get all users (admin only, without password hashes)
  public type UserInfo = {
    id : Nat;
    name : Text;
    email : Text;
    role : Text;
    createdAt : Int;
  };

  public shared func getAllUsers(callerEmail : Text) : async Result<[UserInfo]> {
    if (not isAdminByEmail(callerEmail)) {
      return #err("Unauthorized: Admin access required");
    };

    let userInfos = users.values().map(
      func(user) {
        {
          id = user.id;
          name = user.name;
          email = user.email;
          role = user.role;
          createdAt = user.createdAt;
        };
      }
    ).toArray();

    #ok(userInfos);
  };
};
