import { pythonBasicsData } from './pythonBasics';
import { webDevData, dbSqlData, aiFundamentalsData } from './itCourses';
import { tourismData, aiTravelAssistantData } from './tourismCourses';
import { hotelServiceData, roomManagementData } from './hotelCourses';
import { hairStylingData, aiHairData } from './hairCourses';
import { sewingData, patternData, aiFashionData } from './fashionCourses';
import { cleaningData, aiCleaningData } from './cleaningCourses';

export const ALL_COURSES_DATA: Record<string, any> = {
  '1': pythonBasicsData.lessons,
  '2': webDevData.lessons,
  '3': dbSqlData.lessons,
  '4': aiFundamentalsData.lessons,
  '5': tourismData.lessons,
  '6': aiTravelAssistantData.lessons,
  '7': hotelServiceData.lessons,
  '8': roomManagementData.lessons,
  '9': hairStylingData.lessons,
  '10': aiHairData.lessons,
  '11': sewingData.lessons,
  '12': patternData.lessons,
  '13': aiFashionData.lessons,
  '14': cleaningData.lessons,
  '15': aiCleaningData.lessons,
};
