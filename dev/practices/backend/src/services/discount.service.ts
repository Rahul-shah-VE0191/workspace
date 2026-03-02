import { Discount, IDiscount } from '../models/discount.model';
import mongoose from 'mongoose';
import { OrderType } from '../types/enums';

interface CartItem {
    itemId: mongoose.Types.ObjectId | string;
    categoryId?: mongoose.Types.ObjectId | string;
    qty: number;
    price: number;
}

interface ApplicableDiscount {
    discount: IDiscount;
    savings: number;
}

export class DiscountService {
    /**
     * Evaluate all discounts for a cart and return applicable ones
     */
    async evaluateDiscounts(
        restaurantId: mongoose.Types.ObjectId | string,
        cartItems: CartItem[],
        subtotal: number,
        userId?: mongoose.Types.ObjectId | string,
        orderType?: OrderType
    ): Promise<ApplicableDiscount[]> {
        // Fetch all active discounts for restaurant
        const discounts = await Discount.find({
            restaurantId,
            active: true,
        });

        const applicableDiscounts: ApplicableDiscount[] = [];

        for (const discount of discounts) {
            if (this.isDiscountApplicable(discount, cartItems, subtotal, userId, orderType)) {
                const savings = this.calculateSavings(discount, cartItems, subtotal);
                if (savings > 0) {
                    applicableDiscounts.push({ discount, savings });
                }
            }
        }

        return applicableDiscounts.sort((a, b) => b.savings - a.savings);
    }

    /**
     * Find the best discount combination
     */
    async findBestDiscountCombination(
        restaurantId: mongoose.Types.ObjectId | string,
        cartItems: CartItem[],
        subtotal: number,
        userId?: mongoose.Types.ObjectId | string,
        orderType?: OrderType
    ): Promise<ApplicableDiscount[]> {
        const applicableDiscounts = await this.evaluateDiscounts(
            restaurantId,
            cartItems,
            subtotal,
            userId,
            orderType
        );

        if (applicableDiscounts.length === 0) {
            return [];
        }

        // If only one discount, return it
        if (applicableDiscounts.length === 1) {
            return [applicableDiscounts[0]];
        }

        // Check if any discount is non-stackable
        const nonStackable = applicableDiscounts.find((d) => !d.discount.stackable);

        if (nonStackable) {
            // Return only the best non-stackable discount
            return [applicableDiscounts[0]];
        }

        // All stackable: return all (or implement more complex logic for limits)
        return applicableDiscounts;
    }

    /**
     * Apply a specific discount code
     */
    async applyDiscountCode(
        restaurantId: mongoose.Types.ObjectId | string,
        code: string,
        cartItems: CartItem[],
        subtotal: number,
        userId?: mongoose.Types.ObjectId | string,
        orderType?: OrderType
    ): Promise<{ valid: boolean; discount?: IDiscount; savings?: number; error?: string }> {
        const discount = await Discount.findOne({
            restaurantId,
            code: code.toUpperCase(),
            active: true,
        });

        if (!discount) {
            return { valid: false, error: 'Invalid or expired discount code' };
        }

        if (!this.isDiscountApplicable(discount, cartItems, subtotal, userId, orderType)) {
            return { valid: false, error: 'Discount is not applicable to this order' };
        }

        const savings = this.calculateSavings(discount, cartItems, subtotal);

        if (savings === 0) {
            return { valid: false, error: 'Discount does not provide any savings for this order' };
        }

        return { valid: true, discount, savings };
    }

    /**
     * Check if discount is applicable
     */
    private isDiscountApplicable(
        discount: IDiscount,
        cartItems: CartItem[],
        subtotal: number,
        userId?: mongoose.Types.ObjectId | string,
        orderType?: OrderType
    ): boolean {
        const rules = discount.rules;

        // Check min order value
        if (rules.minOrderValue && subtotal < rules.minOrderValue) {
            return false;
        }

        // Check date range
        if (rules.validFrom && new Date() < new Date(rules.validFrom)) {
            return false;
        }
        if (rules.validTo && new Date() > new Date(rules.validTo)) {
            return false;
        }

        // Check max uses
        if (rules.maxUses && discount.usageCount >= rules.maxUses) {
            return false;
        }

        // Check order type
        if (
            rules.applicableOrderTypes &&
            rules.applicableOrderTypes.length > 0 &&
            orderType &&
            !rules.applicableOrderTypes.includes(orderType)
        ) {
            return false;
        }

        // Check allowed items/categories
        if (rules.allowedItems && rules.allowedItems.length > 0) {
            const hasAllowedItem = cartItems.some((item) =>
                rules.allowedItems!.some((allowed) => allowed.toString() === item.itemId.toString())
            );
            if (!hasAllowedItem) return false;
        }

        if (rules.allowedCategories && rules.allowedCategories.length > 0) {
            const hasAllowedCategory = cartItems.some(
                (item) =>
                    item.categoryId &&
                    rules.allowedCategories!.some(
                        (allowed) => allowed.toString() === item.categoryId?.toString()
                    )
            );
            if (!hasAllowedCategory) return false;
        }

        // Check excluded items
        if (rules.excludedItems && rules.excludedItems.length > 0) {
            const hasExcludedItem = cartItems.some((item) =>
                rules.excludedItems!.some((excluded) => excluded.toString() === item.itemId.toString())
            );
            if (hasExcludedItem) return false;
        }

        return true;
    }

    /**
     * Calculate savings from a discount
     */
    private calculateSavings(
        discount: IDiscount,
        cartItems: CartItem[],
        subtotal: number
    ): number {
        switch (discount.type) {
            case 'percentage':
                return (subtotal * discount.value) / 100;

            case 'fixed':
                return Math.min(discount.value, subtotal);

            case 'free_delivery':
                // This will be handled separately in order calculation
                return 0;

            case 'bogo':
                // BOGO: Buy One Get One - implement basic logic
                // For simplicity, assume it applies to the cheapest eligible item
                const eligibleItems = cartItems.filter((item) => {
                    if (discount.rules.allowedItems && discount.rules.allowedItems.length > 0) {
                        return discount.rules.allowedItems.some(
                            (allowed) => allowed.toString() === item.itemId.toString()
                        );
                    }
                    return true;
                });

                if (eligibleItems.length >= 2) {
                    const sortedByPrice = eligibleItems.sort((a, b) => a.price - b.price);
                    return sortedByPrice[0].price; // Give cheapest item free
                }
                return 0;

            default:
                return 0;
        }
    }

    /**
     * Increment usage count
     */
    async incrementUsageCount(discountId: mongoose.Types.ObjectId | string): Promise<void> {
        await Discount.findByIdAndUpdate(discountId, { $inc: { usageCount: 1 } });
    }
}

export const discountService = new DiscountService();
