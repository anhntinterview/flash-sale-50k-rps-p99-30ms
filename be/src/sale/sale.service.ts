import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';

@Injectable()
export class SaleService {
  constructor(@Inject('REDIS_CLUSTER') private redis: any) {}

  private luaScript = `
    local stock = tonumber(redis.call("GET", KEYS[1]))
    if not stock or stock <= 0 then
      return 0
    end

    if redis.call("SISMEMBER", KEYS[2], ARGV[1]) == 1 then
      return 2
    end

    redis.call("DECR", KEYS[1])
    redis.call("SADD", KEYS[2], ARGV[1])
    redis.call("XADD", KEYS[3], "*",
      "userId", ARGV[1],
      "orderId", ARGV[2],
      "productId", ARGV[3]
    )

    return 1
  `;

  async purchase(userId: string, productId: string) {
    const orderId = randomUUID();

    // Hash tags {productId} make sure 3 keys on 1 slot
    const stockKey = `flash:stock:{${productId}}`;
    const userKey = `flash:user:{${productId}}`;
    const streamKey = `flash:orders:{${productId}}`;

    const result = await this.redis.eval(
      this.luaScript,
      3,
      stockKey,
      userKey,
      streamKey,
      userId,
      orderId,
      productId,
    );

    return { result, orderId };
  }
}
