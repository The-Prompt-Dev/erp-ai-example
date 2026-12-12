export class DomainError extends Error {
  constructor(readonly code: string, message: string) {
    super(message);
    this.name = code;
  }
}
export class NotFoundError extends DomainError {
  constructor(entity: string, id: string) { super("NotFound", `${entity} ${id} not found`); }
}
export class ValidationError extends DomainError {
  constructor(message: string) { super("Validation", message); }
}
export class InvalidTransitionError extends DomainError {
  constructor(from: string, to: string) { super("InvalidTransition", `Can't move an order from ${from} to ${to}`); }
}
export class InsufficientStockError extends DomainError {
  constructor(sku: string, wanted: number, have: number) {
    super("InsufficientStock", `${sku}: need ${wanted}, only ${have} in stock`);
  }
}
export class ForbiddenError extends DomainError {
  constructor(role: string, action: string) { super("Forbidden", `Role ${role} can't ${action}`); }
}
export class ConflictError extends DomainError {
  constructor(message: string) { super("Conflict", message); }
}
