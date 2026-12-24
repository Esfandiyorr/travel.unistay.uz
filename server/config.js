import { join } from 'node:path';

const data = process.env.UNISTAY_DATA_DIR || '/data';

export const paths = {
  database: join(data, 'turfirma.sqlite'),
  media: join(data, 'rasmlar'),
  password: join(data, 'admin.json'),
  backups: join(data, 'zaxira'),
};
