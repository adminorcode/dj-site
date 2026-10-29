import { requireMediaOrUrl } from '../../../../utils/require-media-or-url';

export default requireMediaOrUrl('api::press-asset.press-asset', [
  { media: 'file', url: 'externalUrl', label: 'Press asset file' },
]);