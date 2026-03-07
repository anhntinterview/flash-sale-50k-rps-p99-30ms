import Redis from 'ioredis';

async function initStock() {
  console.log('🔄 Redis Cluster is connecting...');

  const redis = new Redis.Cluster(
    [
      { host: 'redis-node-1', port: 6379 },
      { host: 'redis-node-2', port: 6379 },
      { host: 'redis-node-3', port: 6379 },
    ],
    {
      redisOptions: {
        connectTimeout: 5000,
      },
    },
  );

  redis.on('error', (err) => {
    console.error('❌ Redis Error:', err.message);
    process.exit(1);
  });

  redis.on('ready', () => {
    console.log('✅ Connected Successfully');
  });

  try {
    await redis.ping();
    console.log('🏓 PING OK');

    const productId = 'product-001';
    const stockKey = `flash:stock:{${productId}}`;
    const userKey = `flash:user:{${productId}}`;

    await redis.set(stockKey, '100000');
    await redis.del(userKey);

    const currentStock = await redis.get(stockKey);
    console.log(`✅ Stock was set: ${currentStock}`);

    await redis.quit();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    await redis.quit();
    process.exit(1);
  }
}

initStock();
