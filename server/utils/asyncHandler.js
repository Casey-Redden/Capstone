/**
 * ASYNC HANDLER UTILITY
 * 
 * This is a higher-order function that wraps async route handlers to automatically
 * catch errors and pass them to Express error handling middleware.
 * 
 * Key Learning Concepts:
 * - Higher-order functions (functions that return functions)
 * - Promise error handling and propagation
 * - Express.js error handling patterns
 * - DRY principle (Don't Repeat Yourself) applied to error handling
 * - Functional programming concepts in JavaScript
 * 
 * Problem it solves:
 * Without this utility, every async route handler would need try/catch blocks:
 * 
 * // Without asyncHandler (repetitive):
 * router.get('/users', async (req, res, next) => {
 *   try {
 *     const users = await User.find();
 *     res.json(users);
 *   } catch (error) {
 *     next(error);
 *   }
 * });
 * 
 * // With asyncHandler (clean):
 * router.get('/users', asyncHandler(async (req, res) => {
 *   const users = await User.find();
 *   res.json(users);
 * }));
 * 
 * How it works:
 * 1. Takes an async function as parameter
 * 2. Returns a new function that wraps the async function
 * 3. Uses Promise.resolve() to ensure the result is a Promise
 * 4. If the Promise rejects, .catch() automatically calls next(error)
 * 5. This passes the error to Express error handling middleware
 * 
 * @param {Function} fn - The async route handler function to wrap
 * @returns {Function} - Express middleware function that handles errors automatically
 */
const asyncHandler = (fn) => (req, res, next) => {
  // Wrap the function call in Promise.resolve() to handle both:
  // 1. Functions that return Promises (async functions)
  // 2. Functions that might return values directly
  // If the Promise rejects, automatically call next(error) for Express error handling
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;