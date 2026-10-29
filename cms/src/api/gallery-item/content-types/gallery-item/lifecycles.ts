import { requireMediaOrUrl } from '../../../../utils/require-media-or-url';

export default requireMediaOrUrl('api::gallery-item.gallery-item', [
  { media: 'image', url: 'imageUrl', label: 'Gallery image' },
]);