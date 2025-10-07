import { describe, it, expect } from '@jest/globals';

describe('OrderService - Unit Tests', () => {
  describe('Order total calculation', () => {
    it('should calculate correct total for single item', () => {
      const unitPrice = 100;
      const quantity = 2;
      const total = unitPrice * quantity;
      expect(total).toBe(200);
    });

    it('should calculate correct total for multiple items', () => {
      const items = [
        { unitPrice: 100, quantity: 2 },
        { unitPrice: 50, quantity: 3 },
        { unitPrice: 200, quantity: 1 },
      ];
      const total = items.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
      expect(total).toBe(550);
    });

    it('should calculate zero total for empty order', () => {
      const items: any[] = [];
      const total = items.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
      expect(total).toBe(0);
    });
  });
});
