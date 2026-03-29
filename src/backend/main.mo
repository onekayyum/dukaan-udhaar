import Map "mo:core/Map";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Runtime "mo:core/Runtime";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Float "mo:core/Float";

actor {
  type Customer = {
    id : Nat;
    name : Text;
    mobile : Text;
    reminderEnabled : Bool;
    createdAt : Int;
  };

  module Customer {
    public func compare(customer1 : Customer, customer2 : Customer) : Order.Order {
      Nat.compare(customer1.id, customer2.id);
    };
  };

  type Product = {
    id : Nat;
    name : Text;
    price : Float;
    barcode : Text;
    createdAt : Int;
  };

  module Product {
    public func compare(product1 : Product, product2 : Product) : Order.Order {
      Nat.compare(product1.id, product2.id);
    };
  };

  type Transaction = {
    id : Nat;
    customerId : Nat;
    transactionType : Text; // "udhaar" or "payment"
    amount : Float;
    productName : Text;
    note : Text;
    timestamp : Int;
  };

  module Transaction {
    public func compare(transaction1 : Transaction, transaction2 : Transaction) : Order.Order {
      Nat.compare(transaction1.id, transaction2.id);
    };
  };

  public type CustomerBalance = {
    totalUdhaar : Float;
    totalPaid : Float;
    remaining : Float;
  };

  public type CustomerInput = {
    name : Text;
    mobile : Text;
  };
  public type ProductInput = {
    name : Text;
    price : Float;
    barcode : Text;
  };

  public type TransactionInput = {
    customerId : Nat;
    transactionType : Text;
    amount : Float;
    productName : Text;
    note : Text;
  };

  public type UpdateCustomerInput = {
    name : Text;
    mobile : Text;
    reminderEnabled : Bool;
  };

  public type Error = Text;
  public type CustomerResult = Result.CustomerResult;
  public type ProductResult = Result.ProductResult;
  public type TransactionResult = Result.TransactionResult;
  public type CustomerNotFoundError = Result.CustomerNotFoundError;
  public type ProductNotFoundError = Result.ProductNotFoundError;
  public type TransactionNotFoundError = Result.TransactionNotFoundError;
  public type MobileNotUniqueError = Result.MobileNotUniqueError;
  public type BarcodeNotUniqueError = Result.BarcodeNotUniqueError;

  module Result {
    public type CustomerResult = {
      #ok : Customer;
      #mobileNotUnique : MobileNotUniqueError;
      #notFoundError : CustomerNotFoundError;
    };

    public type ProductResult = {
      #ok : Product;
      #barcodeNotUnique : BarcodeNotUniqueError;
      #notFoundError : ProductNotFoundError;
    };
    public type TransactionResult = {
      #ok : Transaction;
      #notFoundError : TransactionNotFoundError;
    };

    public type CustomerNotFoundError = Error;
    public type ProductNotFoundError = Error;
    public type TransactionNotFoundError = Error;
    public type MobileNotUniqueError = Error;
    public type BarcodeNotUniqueError = Error;
  };

  func isMobileUnique(mobile : Text) : Bool {
    customers.values().all(func(c) { c.mobile != mobile });
  };

  func isBarcodeUnique(barcode : Text) : Bool {
    products.values().all(func(p) { p.barcode != barcode });
  };

  var customerIdCounter = 0;
  var productIdCounter = 0;
  var transactionIdCounter = 0;

  let customers = Map.empty<Nat, Customer>();
  let products = Map.empty<Nat, Product>();
  let transactions = Map.empty<Nat, Transaction>();

  func getProductInternal(productId : Nat) : Product {
    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product with id " # productId.toText() # " does not exist.") };
      case (?product) { product };
    };
  };

  func getCustomerInternal(customerId : Nat) : Customer {
    switch (customers.get(customerId)) {
      case (null) {
        Runtime.trap("Customer with id " # customerId.toText() # " does not exist. ");
      };
      case (?customer) { customer };
    };
  };

  func getTransactionInternal(transactionId : Nat) : Transaction {
    switch (transactions.get(transactionId)) {
      case (null) { Runtime.trap("Transaction with id " # transactionId.toText() # " does not exist.") };
      case (?transaction) { transaction };
    };
  };

  public query ({ caller }) func getAllCustomers() : async [Customer] {
    customers.values().toArray().sort();
  };

  public query ({ caller }) func getCustomerById(id : Nat) : async ?Customer {
    customers.get(id);
  };

  public query ({ caller }) func getAllProducts() : async [Product] {
    products.values().toArray().sort();
  };

  public query ({ caller }) func getProductByBarcode(barcode : Text) : async ?Product {
    products.values().find(func(p) { p.barcode == barcode });
  };

  public query ({ caller }) func getAllTransactions() : async [Transaction] {
    transactions.values().toArray().sort();
  };

  public query ({ caller }) func getCustomerTransactions(customerId : Nat) : async [Transaction] {
    transactions.values().toArray().filter(func(t) { t.customerId == customerId });
  };

  public query ({ caller }) func getCustomerBalance(customerId : Nat) : async CustomerBalance {
    ignore getCustomerInternal(customerId);
    let customerTransactions = transactions.values().toArray().filter(func(t) { t.customerId == customerId });
    var totalUdhaar : Float = 0;
    var totalPaid : Float = 0;

    for (transaction in customerTransactions.values()) {
      switch (transaction.transactionType) {
        case ("udhaar") { totalUdhaar := totalUdhaar + transaction.amount };
        case ("payment") { totalPaid := totalPaid + transaction.amount };
        case (_) {};
      };
    };

    {
      totalUdhaar;
      totalPaid;
      remaining = totalUdhaar - totalPaid;
    };
  };

  public shared ({ caller }) func addCustomer(input : CustomerInput) : async CustomerResult {
    if (not isMobileUnique(input.mobile)) {
      return #mobileNotUnique("Mobile number already exists");
    };

    let newCustomer : Customer = {
      input with
      id = customerIdCounter;
      reminderEnabled = true;
      createdAt = Time.now();
    };
    customers.add(customerIdCounter, newCustomer);
    customerIdCounter += 1;
    #ok(newCustomer);
  };

  public shared ({ caller }) func updateCustomer(id : Nat, input : UpdateCustomerInput) : async CustomerResult {
    switch (customers.get(id)) {
      case (null) { #notFoundError("Customer does not exist") };
      case (?existingCustomer) {
        if ( existingCustomer.mobile != input.mobile and not isMobileUnique(input.mobile) ) {
          return #mobileNotUnique("Mobile number already exists");
        };
        let updatedCustomer : Customer = {
          existingCustomer with
          name = input.name;
          mobile = input.mobile;
          reminderEnabled = input.reminderEnabled;
        };
        customers.add(id, updatedCustomer);
        #ok(updatedCustomer);
      };
    };
  };

  public shared ({ caller }) func deleteCustomer(id : Nat) : async CustomerResult {
    switch (customers.get(id)) {
      case (null) { #notFoundError("Customer does not exist") };
      case (?customer) {
        customers.remove(id);

        for ((transactionId, transaction) in transactions.entries()) {
          if (transaction.customerId == id) {
            transactions.remove(transactionId);
          };
        };
        #ok(customer);
      };
    };
  };

  public shared ({ caller }) func addProduct(input : ProductInput) : async ProductResult {
    if (not isBarcodeUnique(input.barcode)) {
      return #barcodeNotUnique("Barcode already exists");
    };

    let newProduct : Product = {
      input with
      id = productIdCounter;
      createdAt = Time.now();
    };
    products.add(productIdCounter, newProduct);
    productIdCounter += 1;
    #ok(newProduct);
  };

  public shared ({ caller }) func updateProduct(id : Nat, input : ProductInput) : async ProductResult {
    switch (products.get(id)) {
      case (null) { #notFoundError("Product does not exist") };
      case (?existingProduct) {
        if ( existingProduct.barcode != input.barcode and not isBarcodeUnique(input.barcode) ) {
          return #barcodeNotUnique("Barcode already exists");
        };
        let updatedProduct : Product = {
          existingProduct with
          name = input.name;
          price = input.price;
          barcode = input.barcode;
        };
        products.add(id, updatedProduct);
        #ok(updatedProduct);
      };
    };
  };

  public shared ({ caller }) func deleteProduct(id : Nat) : async ProductResult {
    switch (products.get(id)) {
      case (null) { #notFoundError("Product does not exist") };
      case (?product) {
        products.remove(id);
        #ok(product);
      };
    };
  };

  public shared ({ caller }) func addTransaction(input : TransactionInput) : async TransactionResult {
    ignore getCustomerInternal(input.customerId);
    if ( not (input.transactionType == "udhaar" or input.transactionType == "payment") ) {
      Runtime.trap("Invalid transaction type. Must be 'udhaar' or 'payment'.");
    };
    let newTransaction : Transaction = {
      input with
      id = transactionIdCounter;
      timestamp = Time.now();
    };
    transactions.add(transactionIdCounter, newTransaction);
    transactionIdCounter += 1;
    #ok(newTransaction);
  };

  public shared ({ caller }) func deleteTransaction(id : Nat) : async TransactionResult {
    switch (transactions.get(id)) {
      case (null) { #notFoundError("Transaction does not exist") };
      case (?transaction) {
        transactions.remove(id);
        #ok(transaction);
      };
    };
  };
};
