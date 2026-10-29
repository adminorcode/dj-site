import { requireMediaOrUrl } from '../../../../utils/require-media-or-url';

export default requireMediaOrUrl('api::homepage.homepage', [
  { media: 'heroImage', url: 'heroImageUrl', label: 'Hero image' },
  { media: 'portrait', url: 'portraitUrl', label: 'Portrait' },
  { media: 'featuredVideoImage', url: 'featuredVideoImageUrl', label: 'Featured video image' },
]);