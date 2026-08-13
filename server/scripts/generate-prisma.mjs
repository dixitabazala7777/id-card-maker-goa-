import { spawnSync } from 'node:child_process';
import path from 'node:path';

const schema = process.env.VERCEL ? 'prisma/schema.vercel.prisma' : 'prisma/schema.prisma';
const cli = path.resolve('server/node_modules/prisma/build/index.js');
const result = spawnSync(process.execPath, [cli, 'generate', '--schema', schema], { stdio: 'inherit' });
process.exit(result.status ?? 1);
