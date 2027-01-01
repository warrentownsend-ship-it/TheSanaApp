import type { ScrapbookPageDefinition } from '../types/scrapbook';
import { PageOneUltrasound } from './PageOneUltrasound';
import { PageTwoRiver } from './PageTwoRiver';
import { PageThreeGallery } from './PageThreeGallery';
import { PageFourSagwa } from './PageFourSagwa';
import { PageFiveRobotics } from './PageFiveRobotics';
import { PageSixSushi } from './PageSixSushi';
import { PageSevenCollapse } from './PageSevenCollapse';
import { PageEightCoupon } from './PageEightCoupon';

/**
 * Scrapbook pages registry (8 pages total).
 */
export const SCRAPBOOK_PAGES: ScrapbookPageDefinition[] = [
  { id: 'page-1', label: 'Page 1 — First Hello', Component: PageOneUltrasound },
  { id: 'page-2', label: 'Page 2 — Baptism', Component: PageTwoRiver },
  { id: 'page-3', label: 'Page 3 — Photo Gallery', Component: PageThreeGallery },
  { id: 'page-4', label: 'Page 4 — Sagwa', Component: PageFourSagwa },
  { id: 'page-5', label: 'Page 5 — Robotics Class', Component: PageFiveRobotics },
  { id: 'page-6', label: 'Page 6 — Sushi Making', Component: PageSixSushi },
  { id: 'page-7', label: 'Page 7 — Collapse Game', Component: PageSevenCollapse },
  { id: 'page-8', label: 'Page 8 — Coupon', Component: PageEightCoupon },
];
