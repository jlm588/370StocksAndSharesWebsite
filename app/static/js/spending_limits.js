// function assert(condition, message) {
//     if (condition) {
//         console.log("Assertion passed: " + message);
//      } else {
//         console.error("Assertion failed: " + message);
//         throw new Error(message || "Assertion failed");
//     }
// }

// //reset localStorage for testing
// function resetLocalStorage() {
//     localStorage.clear();
// }

// function setSpendingLimit(category, amount) {

//     const limits = JSON.parse(localStorage.getItem("spendingLimits")) || {};
//     limits[category] = amount;
//     localStorage.setItem("spendingLimits", JSON.stringify(limits));
// }

// function removeSpendingLimit() {
//     localStorage.removeItem("spendingLimits");
// }

// function getSpendingLimit(category) {
//   const limits = JSON.parse(localStorage.getItem("spendingLimits")) || {};
//   return limits[category] ?? null;
// }

// // test setting limit
// function test1() {
//     resetLocalStorage();
//     setSpendingLimit("groceries", 100);
//     const value = getSpendingLimit("groceries");
//     assert(value === 100, "Spending limit should be set to 100");
//     //
// }

// //test updating limit
// function test2() {
//     resetLocalStorage();
//     setSpendingLimit("groceries", 100);
//     setSpendingLimit("groceries", 150);
//     const value = getSpendingLimit("groceries");
//     assert(value === 150, "Spending limit should be updated to 150");

// }

// //test multiple categories
// function test3() {
//     resetLocalStorage();
//     setSpendingLimit("groceries", 100);
//     setSpendingLimit("entertainment", 200);
//     const groceriesValue = getSpendingLimit("groceries");
//     const entertainmentValue = getSpendingLimit("entertainment");
//     assert(groceriesValue === 100, "Groceries limit should be 100");
//     assert(entertainmentValue === 200, "Entertainment limit should be 200");


// }

// function runAllTests() {
//     console.log("Running tests...")
//     test1();
//     test2();
//     test3();
//     console.log("All tests completed.")
// }
// if (typeof window !== "undefined") {
//   runAllTests();
// }