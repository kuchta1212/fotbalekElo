/**
 * API service methods for all endpoints
 */

import { get, post, put, del, buildQueryString, type FetchOptions } from './api';
import type {
  LeaderboardResponse,
  PlayerDetailResponse,
  PlayersListResponse,
  MatchesListResponse,
  LastMatchResponse,
  DoodleUpcomingResponse,
  DoodleDetailResponse,
  UpdateAvailabilityRequest,
  UpdateAvailabilityResponse,
  BackgroundImagesResponse,
  AppConfigurationResponse,
  GenerateTeamsResponse,
  AddPlayerRequest,
  AddMatchRequest,
  AddMatchResponse,
  DeleteLastMatchResponse,
  MatchPlayersResponse,
  CalculateBillingRequest,
  CalculateBillingResponse,
  FinanceReport,
  SaveBillingReportRequest,
} from '@/types/api';
import type { Season } from '@/types/domain';

// Public endpoints

export const leaderboardService = {
  get: (season: Season = 'Overall') => 
    get<LeaderboardResponse>(`/api/leaderboards${buildQueryString({ season })}`),
};

export const playersService = {
  list: () => get<PlayersListResponse>('/api/players'),
  get: (id: string) => get<PlayerDetailResponse>(`/api/players/${id}`),
};

export const matchesService = {
  list: (year?: number, month?: number) => {
    const params: Record<string, string> = {};
    if (year !== undefined) params.year = String(year);
    if (month !== undefined) params.month = String(month);
    return get<MatchesListResponse>(`/api/matches${buildQueryString(params)}`);
  },
  getLast: () => get<LastMatchResponse>('/api/matches/last'),
  getPlayersForMatch: () => get<MatchPlayersResponse>('/api/matches/players'),
};

export const doodleService = {
  upcoming: (count: number = 5) => 
    get<DoodleUpcomingResponse>(`/api/doodle/upcoming${buildQueryString({ count })}`),
  get: (date: string) => get<DoodleDetailResponse>(`/api/doodle/${date}`),
  updateAvailability: (date: string, request: UpdateAvailabilityRequest) =>
    put<UpdateAvailabilityResponse>(`/api/doodle/${date}/availability`, request),
  advancePoll: (auth: { username: string; password: string }) =>
    post<{ success: boolean; message: string; removedDate: string; addedDate: string }>(
      '/api/doodle/advance-poll',
      {},
      {
        useBasicAuth: true,
        ...auth,
      } as FetchOptions
    ),
};

export const teamsService = {
  generate: (date: string, season: string) =>
    get<GenerateTeamsResponse>(`/api/teams/generate${buildQueryString({ date, season })}`),
};

export const configService = {
  get: () => get<AppConfigurationResponse>('/api/config'),
  getBackgroundImages: () => get<BackgroundImagesResponse>('/api/background-images'),
};

// Admin endpoints (require Basic Auth)

export const adminService = {
addPlayer: (request: AddPlayerRequest, auth: { username: string; password: string }) =>
  post<{ id: string; name: string; message: string }>('/api/players', request, {
    useBasicAuth: true,
    ...auth,
  } as FetchOptions),
  
  addMatch: (request: AddMatchRequest, auth: { username: string; password: string }) =>
    post<AddMatchResponse>('/api/matches', request, {
      useBasicAuth: true,
      ...auth,
    } as FetchOptions),

  deleteLastMatch: (auth: { username: string; password: string }, expectedId?: string) =>
    del<DeleteLastMatchResponse>(`/api/matches/last${buildQueryString({ expectedId })}`, {
      useBasicAuth: true,
      ...auth,
    } as FetchOptions),
};

export const billingService = {
  calculate: (request: CalculateBillingRequest, auth: { username: string; password: string }) =>
    post<CalculateBillingResponse>('/api/billing/calculate', request, {
      useBasicAuth: true,
      ...auth,
    } as FetchOptions),

  getReport: () => get<FinanceReport>('/api/billing/report'),

  saveReport: (request: SaveBillingReportRequest, auth: { username: string; password: string }) =>
    post<FinanceReport>('/api/billing/report', request, {
      useBasicAuth: true,
      ...auth,
    } as FetchOptions),

  settlePlayer: (playerId: string, auth: { username: string; password: string }) =>
    del<FinanceReport>(`/api/billing/report/players/${playerId}`, {
      useBasicAuth: true,
      ...auth,
    } as FetchOptions),
};
