import { Module, Global } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Global()
@Module({
  providers: [
    {
      provide: 'REDIS_CLUSTER',
      useFactory: (config: ConfigService) => {
        const nodesString = config.get<string>('REDIS_CLUSTER_NODES');

        if (!nodesString) {
          throw new Error('REDIS_CLUSTER_NODES is not defined');
        }

        const nodes = nodesString.split(',').map((n) => {
          const [host, port] = n.split(':');
          return { host, port: Number(port) };
        });

        const cluster = new Redis.Cluster(nodes, {
          lazyConnect: true, // ← Thay đổi ở đây
          redisOptions: {
            maxRetriesPerRequest: null,
            connectTimeout: 10000,
          },
          clusterRetryStrategy: (times) => {
            console.log(`🔄 Redis Cluster retry attempt ${times}`);
            if (times > 5) {
              console.error(
                '❌ Redis Cluster connection failed after 5 retries',
              );
              return null;
            }
            return Math.min(100 * times, 2000);
          },
        });

        cluster.on('error', (err) => {
          console.error('❌ Redis Cluster Error:', err.message);
        });

        cluster.on('ready', () => {
          console.log('✅ Redis Cluster connected successfully');
        });

        // Connect async after factory return
        setImmediate(() => {
          cluster.connect().catch((err) => {
            console.error('❌ Failed to connect Redis Cluster:', err.message);
          });
        });

        return cluster;
      },
      inject: [ConfigService],
    },
  ],
  exports: ['REDIS_CLUSTER'],
})
export class RedisModule {}
