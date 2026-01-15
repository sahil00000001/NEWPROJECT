// import { renderHook, act } from '@testing-library/react';
// import { Provider } from 'react-redux';
// import { describe, beforeEach, vi, expect, it, Mock } from 'vitest';
// import configureStore from 'redux-mock-store';

// const mockStore = configureStore([]);
// const store = mockStore({
//   appState: {
//     defaultSite: 'testSite',
//     permissions: {
//       manufacturer: {
//         create: true,
//         delete: true,
//         edit: true,
//       },
//     },
//   },
// });

// const mockEndpointsListResponse = {
//   data: {
//     endPoints: [ 
//       {
//         id: 11900,
//         tag: "/L022/O011/points/S0128",
//         source: "BMS",
//         unit: null,
//         description: "Data_Hall_Z2_Avg_Overall_Temp",
//         location: null,
//         recordedAt: "2025-03-03T09:00:35",
//         ingestedAt: "2023-10-30T21:06:12.49",
//         value: 27.59,
//       },
//     ],
//   },
// };

// const mockEmptyEndpointsListResponse = {
//   data: { endPoints: [] }, 
// };

// const mockEndpointsColumnResponse = {
//   data: JSON.stringify({
//     id: true,
//     tag: true,
//     source: true,
//     unit: true,
//     description: true,
//     location: true,
//     recordedAt: true,
//     ingestedAt: true,
//     value: true,
//   }),
// };

// const tMock = vi.fn((key: string) => key);
// const i18nMock = { changeLanguage: vi.fn() };

// vi.mock('react-i18next', () => ({
//   useTranslation: () => ({
//     t: tMock,
//     i18n: i18nMock,
//   }),
//   initReactI18next: {
//     type: 'backend',
//     init: vi.fn(),
//   },
// }));

// vi.mock('../providers/EndpointsProvider', () => ({
//   EndpointsList: vi.fn(),
//   EndpointsColumn: vi.fn(),
// }));

// import EndpointsHandler from '../handlers/EndpointsHandler';
// import { 
//   EndpointsList, 
//   EndpointsColumn,
// } from '../providers/EndpointsProvider';

// const wrapper = ({ children }: { children: React.ReactNode }) => (
//   <Provider store={store}>{children}</Provider>
// );

// describe('EndpointsHandler', () => {
//   beforeEach(() => {
//     vi.clearAllMocks();

//     (EndpointsList as Mock).mockResolvedValue(mockEndpointsListResponse);
//     (EndpointsColumn as Mock).mockResolvedValue(mockEndpointsColumnResponse);
//   });

//   it('should handle empty EndpointsList response correctly', async () => {
//     const { result } = renderHook(() => EndpointsHandler(), { wrapper });

//     (EndpointsList as Mock).mockResolvedValueOnce(mockEmptyEndpointsListResponse);

//     await act(async () => {
//       await result.current.getEndpointsList();
//     });

//     expect(EndpointsList).toHaveBeenCalled();
//     expect(result.current.tableInfo.data).toEqual([]);
//   });

//   it('should fetch and update Endpoints list on initialization', async () => {
//     const { result } = renderHook(() => EndpointsHandler(), { wrapper });
//     await act(async () => {
//       await result.current.getEndpointsList();
//     });

//     const expectedResult = [
//       {
//           id: 11900,
//           tag: "/L022/O011/points/S0128",
//           source: "BMS",
//           unit: null,
//           description: "Data_Hall_Z2_Avg_Overall_Temp",
//           location: null,
//           recordedAt: "03/03/2025 14:30:35",
//           ingestedAt: "31/10/2023 02:36:12",
//           value: 27.59,
//           fieldId:1,
//       }
//   ];

//     expect(EndpointsList).toHaveBeenCalledTimes(2); 
//     expect(result.current.tableInfo.data).toEqual(expectedResult);
//   });

  
// });
