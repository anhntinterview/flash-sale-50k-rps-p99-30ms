import { Controller, Post, Param, Body } from '@nestjs/common';
import { SaleService } from './sale.service';

@Controller('sale')
export class SaleController {
  constructor(private readonly saleService: SaleService) {}

  @Post(':productId')
  async purchase(
    @Param('productId') productId: string,
    @Body('userId') userId: string,
  ) {
    const { result, orderId } = await this.saleService.purchase(
      userId,
      productId,
    );

    if (result === 0) {
      return { message: 'Out of stock' };
    }

    if (result === 2) {
      return { message: 'Duplicate order' };
    }

    return { message: 'Success', orderId };
  }
}
