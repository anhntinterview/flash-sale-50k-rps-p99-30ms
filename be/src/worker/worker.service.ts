import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class WorkerService implements OnModuleInit {
  constructor(
    @Inject('REDIS_CLUSTER') private redis: any,
    private prisma: PrismaService,
  ) {}

  async onModuleInit() {
    console.log('🔧 Worker initializing...');
    await this.initConsumerGroup();
    setImmediate(() => {
      this.consume();
    });
  }

  async initConsumerGroup() {
    try {
      await this.redis.xgroup(
        'CREATE',
        'flash:orders:{product-001}',
        'order-group',
        '$',
        'MKSTREAM',
      );
      console.log('✅ Consumer group created');
    } catch (e) {
      console.log('ℹ️ Consumer group already exists');
    }
  }

  async consume() {
    console.log('👂 Worker listening for messages...');
    while (true) {
      try {
        const data = await this.redis.xreadgroup(
          'GROUP',
          'order-group',
          'worker-1',
          'BLOCK',
          1000, // ← Decrease timeout to 1s
          'COUNT',
          100, // ← Increase to 100 messages for one time
          'STREAMS',
          'flash:orders:{product-001}',
          '>',
        );

        if (!data) {
          console.log('⏳ No new messages');
          continue;
        }

        const [_, messages] = data[0];
        console.log(`📨 Processing ${messages.length} messages`);

        // Batch insert vào Postgres
        const orders = [];
        const ackIds = [];

        for (const [id, fields] of messages) {
          const parsed = {};
          for (let i = 0; i < fields.length; i += 2) {
            parsed[fields[i]] = fields[i + 1];
          }

          orders.push({
            id: parsed['orderId'],
            userId: parsed['userId'],
            productId: parsed['productId'],
          });
          ackIds.push(id);
        }

        // Batch insert
        await this.prisma.order.createMany({
          data: orders,
          skipDuplicates: true,
        });

        // Batch ACK
        await this.redis.xack(
          'flash:orders:{product-001}',
          'order-group',
          ...ackIds,
        );

        console.log(`✅ Saved ${orders.length} orders to DB`);
      } catch (e) {
        console.error('❌ Worker error:', e.message);
      }
    }
  }
}
