/* ValidationError - one rule violation, carrying the field it belongs to.
   The UI maps `field` to the matching input, tests assert on `rule`. */
class ValidationError extends Error {
  constructor(field, rule, message) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
    this.rule = rule;
  }
}

if (typeof module !== 'undefined' && module.exports) module.exports = { ValidationError };
if (typeof module !== 'undefined' && module.exports) globalThis.ValidationError = ValidationError;
