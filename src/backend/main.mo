import Map "mo:core/Map";
import Order "mo:core/Order";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Nat "mo:core/Nat";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  module TransactionId {
    public func compare(id1 : TransactionId, id2 : TransactionId) : Order.Order {
      Nat.compare(id1, id2);
    };
  };

  module Transaction {
    public func compare(t1 : Transaction, t2 : Transaction) : Order.Order {
      TransactionId.compare(t1.id, t2.id);
    };
  };

  module TransactionRange {
    public func compare(r1 : TransactionRange, r2 : TransactionRange) : Order.Order {
      Transaction.compare(r1.from, r2.from);
    };
  };

  module Category {
    public func compare(c1 : Category, c2 : Category) : Order.Order {
      Text.compare(c1.name, c2.name);
    };
  };

  module BudgetStats {
    public func compareByMonthYear(b1 : BudgetStats, b2 : BudgetStats) : Order.Order {
      Nat.compare(b1.year, b2.year);
    };
  };

  type Month = Nat;
  type Year = Nat;

  public type Category = {
    name : Text;
    icon : Text;
    isDefault : Bool;
  };

  public type Transaction = {
    id : TransactionId;
    amount : Nat;
    category : Text;
    description : ?Text;
    timestamp : Time.Time;
    isIncome : Bool;
  };

  public type SavingsGoal = {
    id : SavingsGoalId;
    targetAmount : Nat;
    savedAmount : Nat;
    creationYear : Year;
    creationMonth : Month;
    isActive : Bool;
  };

  public type BudgetStats = {
    year : Year;
    month : Month;
    totalIncome : Nat;
    totalExpenses : Nat;
    balance : Nat;
    savings : Nat;
  };

  public type CategoryInput = {
    name : Text;
    icon : Text;
    isDefault : Bool;
  };

  public type TransactionInput = {
    amount : Nat;
    category : Text;
    description : ?Text;
    isIncome : Bool;
  };

  public type FilterRange = {
    fromYear : Nat;
    toYear : Nat;
  };

  public type TransactionRange = {
    from : Transaction;
    to : Transaction;
  };

  public type SavingGoalInput = {
    targetAmount : Nat;
    creationYear : Year;
    creationMonth : Month;
  };

  public type TransactionId = Nat;
  public type SavingsGoalId = Nat;
  public type QueryRange = {
    #range : TransactionRange;
    #year : {
      year : Nat;
      month : Month;
    };
  };

  public type UserProfile = {
    name : Text;
    language : Text;
  };

  // Initialize access control
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User data storage
  let userProfiles = Map.empty<Principal, UserProfile>();
  let userTransactions = Map.empty<Principal, [Transaction]>();
  let userCategories = Map.empty<Principal, [Category]>();
  let userSavingsGoals = Map.empty<Principal, [SavingsGoal]>();
  var nextTransactionId : Nat = 0;
  var nextSavingsGoalId : Nat = 0;

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Categories Management
  public query ({ caller }) func getDefaultCategories() : async [Category] {
    // Anyone can view default categories (including guests for UI purposes)
    [
      { name = "الراتب"; icon = "💰"; isDefault = true },
      { name = "دخل إضافي"; icon = "🤑"; isDefault = true },
      { name = "إيجار"; icon = "🏠"; isDefault = true },
      { name = "سيارة/وقود"; icon = "🚗"; isDefault = true },
      { name = "مصاريف أطفال"; icon = "👶"; isDefault = true },
      { name = "بقالة"; icon = "🛒"; isDefault = true },
      { name = "فواتير (كهرباء/ماء/انترنت)"; icon = "🔌"; isDefault = true },
      { name = "أخرى"; icon = "📝"; isDefault = true },
    ];
  };

  public query ({ caller }) func getUserCategories() : async [Category] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their categories");
    };
    switch (userCategories.get(caller)) {
      case (?categories) { categories };
      case null { [] };
    };
  };

  public shared ({ caller }) func addUserCategory(category : CategoryInput) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add categories");
    };
    let newCategory : Category = {
      name = category.name;
      icon = category.icon;
      isDefault = category.isDefault;
    };
    let currentCategories = switch (userCategories.get(caller)) {
      case (?categories) { categories };
      case null { [] };
    };
    let updatedCategories = currentCategories.concat([newCategory]);
    userCategories.add(caller, updatedCategories);
  };

  public shared ({ caller }) func deleteUserCategory(categoryName : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete categories");
    };
    let currentCategories = switch (userCategories.get(caller)) {
      case (?categories) { categories };
      case null { [] };
    };
    let updatedCategories = currentCategories.filter(func(c) { c.name != categoryName });
    userCategories.add(caller, updatedCategories);
  };

  // Transaction Management
  public shared ({ caller }) func addTransaction(input : TransactionInput) : async TransactionId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add transactions");
    };
    let transactionId = nextTransactionId;
    nextTransactionId += 1;

    let newTransaction : Transaction = {
      id = transactionId;
      amount = input.amount;
      category = input.category;
      description = input.description;
      timestamp = Time.now();
      isIncome = input.isIncome;
    };

    let currentTransactions = switch (userTransactions.get(caller)) {
      case (?transactions) { transactions };
      case null { [] };
    };
    let updatedTransactions = currentTransactions.concat([newTransaction]);
    userTransactions.add(caller, updatedTransactions);
    transactionId;
  };

  public query ({ caller }) func getTransactions() : async [Transaction] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their transactions");
    };
    switch (userTransactions.get(caller)) {
      case (?transactions) { transactions };
      case null { [] };
    };
  };

  public query ({ caller }) func getTransactionsByUser(user : Principal) : async [Transaction] {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own transactions");
    };
    switch (userTransactions.get(user)) {
      case (?transactions) { transactions };
      case null { [] };
    };
  };

  public query ({ caller }) func mapTransactionById(transactions : [Transaction], id : TransactionId) : async ?Transaction {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can query transactions");
    };
    transactions.find<Transaction>(func(t) { t.id == id });
  };

  public query ({ caller }) func filterTransactionsByMonth(year : Nat, month : Month) : async [Transaction] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can filter their transactions");
    };
    let allTransactions = switch (userTransactions.get(caller)) {
      case (?transactions) { transactions };
      case null { [] };
    };

    allTransactions.filter<Transaction>(func(t) {
      // let transactionDate = Time.toMonthYear(t.timestamp);
      // transactionDate.year == year and transactionDate.month == month;
      true;
    });
  };

  public shared ({ caller }) func deleteTransaction(id : TransactionId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete transactions");
    };
    let currentTransactions = switch (userTransactions.get(caller)) {
      case (?transactions) { transactions };
      case null { [] };
    };
    let updatedTransactions = currentTransactions.filter(func(t) { t.id != id });
    userTransactions.add(caller, updatedTransactions);
  };

  // Savings Goals Management
  public shared ({ caller }) func createSavingsGoal(input : SavingGoalInput) : async SavingsGoalId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create savings goals");
    };
    let goalId = nextSavingsGoalId;
    nextSavingsGoalId += 1;

    let newGoal : SavingsGoal = {
      id = goalId;
      targetAmount = input.targetAmount;
      savedAmount = 0;
      creationYear = input.creationYear;
      creationMonth = input.creationMonth;
      isActive = true;
    };

    let currentGoals = switch (userSavingsGoals.get(caller)) {
      case (?goals) { goals };
      case null { [] };
    };
    let updatedGoals = currentGoals.concat([newGoal]);
    userSavingsGoals.add(caller, updatedGoals);
    goalId;
  };

  public query ({ caller }) func getSavingsGoals() : async [SavingsGoal] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their savings goals");
    };
    switch (userSavingsGoals.get(caller)) {
      case (?goals) { goals };
      case null { [] };
    };
  };

  public shared ({ caller }) func updateSavingsGoal(goalId : SavingsGoalId, savedAmount : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update savings goals");
    };
    let currentGoals = switch (userSavingsGoals.get(caller)) {
      case (?goals) { goals };
      case null { [] };
    };
    let updatedGoals = currentGoals.map(func(g) {
      if (g.id == goalId) {
        {
          id = g.id;
          targetAmount = g.targetAmount;
          savedAmount = savedAmount;
          creationYear = g.creationYear;
          creationMonth = g.creationMonth;
          isActive = g.isActive;
        };
      } else {
        g;
      };
    });
    userSavingsGoals.add(caller, updatedGoals);
  };

  public shared ({ caller }) func deactivateSavingsGoal(goalId : SavingsGoalId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can deactivate savings goals");
    };
    let currentGoals = switch (userSavingsGoals.get(caller)) {
      case (?goals) { goals };
      case null { [] };
    };
    let updatedGoals = currentGoals.map(func(g) {
      if (g.id == goalId) {
        {
          id = g.id;
          targetAmount = g.targetAmount;
          savedAmount = g.savedAmount;
          creationYear = g.creationYear;
          creationMonth = g.creationMonth;
          isActive = false;
        };
      } else {
        g;
      };
    });
    userSavingsGoals.add(caller, updatedGoals);
  };

  // Budget Statistics
  public query ({ caller }) func getMonthlyStats(year : Nat, month : Month) : async BudgetStats {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their statistics");
    };

    var transactions = (switch (userTransactions.get(caller)) {
      case (?transactions) { transactions };
      case null { [] };
    }).filter(func(t) { true });

    var totalIncome : Nat = 0;
    var totalExpenses : Nat = 0;

    for (transaction in transactions.vals()) {
      if (transaction.isIncome) {
        totalIncome += transaction.amount;
      } else {
        totalExpenses += transaction.amount;
      };
    };

    let balance = if (totalIncome >= totalExpenses) {
      totalIncome - totalExpenses;
    } else {
      0;
    };

    {
      year;
      month;
      totalIncome;
      totalExpenses;
      balance;
      savings = balance;
    };
  };

  public query ({ caller }) func getMonthlyStatsByUser(user : Principal, year : Nat, month : Month) : async BudgetStats {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own statistics");
    };
    let allTransactions = switch (userTransactions.get(user)) {
      case (?transactions) { transactions };
      case null { [] };
    };

    let transactions = allTransactions.filter(func(t) {
      true;
    });

    var totalIncome : Nat = 0;
    var totalExpenses : Nat = 0;

    for (transaction in transactions.vals()) {
      if (transaction.isIncome) {
        totalIncome += transaction.amount;
      } else {
        totalExpenses += transaction.amount;
      };
    };

    let balance = if (totalIncome >= totalExpenses) {
      totalIncome - totalExpenses;
    } else {
      0;
    };

    {
      year;
      month;
      totalIncome;
      totalExpenses;
      balance;
      savings = balance;
    };
  };
};
