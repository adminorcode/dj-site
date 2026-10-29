import { requireMediaOrUrl } from '../../../../utils/require-media-or-url';

export default requireMediaOrUrl('api::press-kit.press-kit', [
  { media: 'heroImage', url: 'heroImageUrl', label: 'Press kit hero image' },
]);