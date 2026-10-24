import { cachedAssetUrl } from './asset-cache.mjs';
export function modelAssetUrl(id: string, file: string) {
 return cachedAssetUrl(`/models/${id}/${file}`);
}
