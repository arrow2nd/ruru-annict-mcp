const PAGE_INFO_FRAGMENT = `
  fragment PageInfoFragment on PageInfo {
    endCursor
    hasNextPage
    hasPreviousPage
    startCursor
  }
`;

const WORK_FRAGMENT = `
  fragment WorkFragment on Work {
    annictId
    id
    title
    titleKana
    media
    seasonName
    seasonYear
    viewerStatusState
    episodesCount
    watchersCount
    reviewsCount
    officialSiteUrl
    wikipediaUrl
    twitterUsername
    twitterHashtag
    satisfactionRate
    noEpisodes
  }
`;

const EPISODE_FRAGMENT = `
  fragment EpisodeFragment on Episode {
    annictId
    id
    number
    numberText
    title
    sortNumber
    recordsCount
    viewerDidTrack
    viewerRecordsCount
  }
`;

const RECORD_FRAGMENT = `
  fragment RecordFragment on Record {
    annictId
    id
    ratingState
    likesCount
    createdAt
    user { name username }
    work { title }
    episode { numberText title }
  }
`;

const REVIEW_FRAGMENT = `
  fragment ReviewFragment on Review {
    annictId
    id
    title
    body
    ratingAnimationState
    ratingMusicState
    ratingStoryState
    ratingCharacterState
    ratingOverallState
    likesCount
    createdAt
    user { name username }
  }
`;

const CAST_FRAGMENT = `
  fragment CastFragment on Cast {
    id
    name
    sortNumber
    character { name nameEn }
    person { name nameEn }
  }
`;

const STAFF_FRAGMENT = `
  fragment StaffFragment on Staff {
    id
    name
    roleText
    sortNumber
    resource {
      ... on Person { name nameEn }
      ... on Organization { name nameEn }
    }
  }
`;

const USER_FRAGMENT = `
  fragment UserFragment on User {
    annictId
    username
    name
    description
    avatarUrl
    url
    recordsCount
    followingsCount
    followersCount
    wannaWatchCount
    watchingCount
    watchedCount
    onHoldCount
    stopWatchingCount
    createdAt
  }
`;

const CHARACTER_FRAGMENT = `
  fragment CharacterFragment on Character {
    annictId
    id
    name
    nameKana
    nameEn
    age
    birthday
    description
    favoriteCharactersCount
  }
`;

const PERSON_FRAGMENT = `
  fragment PersonFragment on Person {
    annictId
    id
    name
    nameKana
    nameEn
    birthday
    url
    wikipediaUrl
    twitterUsername
    favoritePeopleCount
    castsCount
    staffsCount
  }
`;

const ORGANIZATION_FRAGMENT = `
  fragment OrganizationFragment on Organization {
    annictId
    id
    name
    nameKana
    nameEn
    url
    wikipediaUrl
    twitterUsername
    favoriteOrganizationsCount
    staffsCount
  }
`;

export const SEARCH_WORKS_QUERY = `
  query SearchWorks($titles: [String!], $seasons: [String!], $annictIds: [Int!], $orderBy: WorkOrder, $first: Int, $after: String) {
    searchWorks(titles: $titles, seasons: $seasons, annictIds: $annictIds, orderBy: $orderBy, first: $first, after: $after) {
      edges { node { ...WorkFragment } cursor }
      pageInfo { ...PageInfoFragment }
    }
  }
  ${WORK_FRAGMENT}
  ${PAGE_INFO_FRAGMENT}
`;

export const GET_WORK_INFO_QUERY = `
  query GetWorkInfo($annictId: Int!) {
    searchWorks(annictIds: [$annictId]) {
      nodes {
        ...WorkFragment
        image { recommendedImageUrl copyright facebookOgImageUrl }
        episodes(orderBy: { field: SORT_NUMBER, direction: ASC }, first: 50) {
          nodes { ...EpisodeFragment }
        }
        casts(orderBy: { field: SORT_NUMBER, direction: ASC }, first: 50) {
          nodes { ...CastFragment }
        }
        staffs(orderBy: { field: SORT_NUMBER, direction: ASC }, first: 50) {
          nodes { ...StaffFragment }
        }
        reviews(orderBy: { field: CREATED_AT, direction: DESC }, first: 10) {
          nodes { ...ReviewFragment }
        }
      }
    }
  }
  ${WORK_FRAGMENT}
  ${EPISODE_FRAGMENT}
  ${CAST_FRAGMENT}
  ${STAFF_FRAGMENT}
  ${REVIEW_FRAGMENT}
`;

export const GET_EPISODES_QUERY = `
  query GetEpisodes($annictId: Int!, $orderBy: EpisodeOrder, $first: Int, $after: String) {
    searchWorks(annictIds: [$annictId]) {
      nodes {
        episodes(orderBy: $orderBy, first: $first, after: $after) {
          edges { node { ...EpisodeFragment } cursor }
          pageInfo { ...PageInfoFragment }
        }
      }
    }
  }
  ${EPISODE_FRAGMENT}
  ${PAGE_INFO_FRAGMENT}
`;

export const GET_UNWATCHED_EPISODES_QUERY = `
  query GetUnwatchedEpisodes {
    viewer {
      libraryEntries(states: [WATCHING], orderBy: { direction: DESC, field: LAST_TRACKED_AT }) {
        nodes {
          work { title }
          nextEpisode { ...EpisodeFragment }
        }
      }
    }
  }
  ${EPISODE_FRAGMENT}
`;

export const GET_LIBRARY_QUERY = `
  query GetLibrary($states: [StatusState!], $seasons: [String!], $first: Int, $after: String) {
    viewer {
      libraryEntries(states: $states, seasons: $seasons, first: $first, after: $after, orderBy: { direction: DESC, field: LAST_TRACKED_AT }) {
        edges { node { work { ...WorkFragment } } cursor }
        pageInfo { ...PageInfoFragment }
      }
    }
  }
  ${WORK_FRAGMENT}
  ${PAGE_INFO_FRAGMENT}
`;

export const GET_VIEWER_QUERY = `
  query GetViewer {
    viewer { ...UserFragment }
  }
  ${USER_FRAGMENT}
`;

export const GET_PROGRAMS_QUERY = `
  query GetPrograms($unwatched: Boolean, $orderBy: ProgramOrder, $first: Int, $after: String) {
    viewer {
      programs(unwatched: $unwatched, orderBy: $orderBy, first: $first, after: $after) {
        edges {
          node {
            id
            startedAt
            rebroadcast
            channel { name }
            work { title }
            episode { numberText title }
          }
          cursor
        }
        pageInfo { ...PageInfoFragment }
      }
    }
  }
  ${PAGE_INFO_FRAGMENT}
`;

export const GET_RECORDS_QUERY = `
  query GetRecords($hasComment: Boolean, $orderBy: RecordOrder, $first: Int, $after: String) {
    viewer {
      records(hasComment: $hasComment, orderBy: $orderBy, first: $first, after: $after) {
        edges { node { ...RecordFragment } cursor }
        pageInfo { ...PageInfoFragment }
      }
    }
  }
  ${RECORD_FRAGMENT}
  ${PAGE_INFO_FRAGMENT}
`;

export const SEARCH_CHARACTERS_QUERY = `
  query SearchCharacters($names: [String!], $annictIds: [Int!], $orderBy: CharacterOrder, $first: Int, $after: String) {
    searchCharacters(names: $names, annictIds: $annictIds, orderBy: $orderBy, first: $first, after: $after) {
      edges { node { ...CharacterFragment } cursor }
      pageInfo { ...PageInfoFragment }
    }
  }
  ${CHARACTER_FRAGMENT}
  ${PAGE_INFO_FRAGMENT}
`;

export const SEARCH_PEOPLE_QUERY = `
  query SearchPeople($names: [String!], $annictIds: [Int!], $orderBy: PersonOrder, $first: Int, $after: String) {
    searchPeople(names: $names, annictIds: $annictIds, orderBy: $orderBy, first: $first, after: $after) {
      edges { node { ...PersonFragment } cursor }
      pageInfo { ...PageInfoFragment }
    }
  }
  ${PERSON_FRAGMENT}
  ${PAGE_INFO_FRAGMENT}
`;

export const SEARCH_ORGANIZATIONS_QUERY = `
  query SearchOrganizations($names: [String!], $annictIds: [Int!], $orderBy: OrganizationOrder, $first: Int, $after: String) {
    searchOrganizations(names: $names, annictIds: $annictIds, orderBy: $orderBy, first: $first, after: $after) {
      edges { node { ...OrganizationFragment } cursor }
      pageInfo { ...PageInfoFragment }
    }
  }
  ${ORGANIZATION_FRAGMENT}
  ${PAGE_INFO_FRAGMENT}
`;

export const CREATE_RECORD_MUTATION = `
  mutation CreateRecord($episodeId: ID!, $ratingState: RatingState) {
    createRecord(input: { episodeId: $episodeId, ratingState: $ratingState }) {
      record { ...RecordFragment }
    }
  }
  ${RECORD_FRAGMENT}
`;

export const UPDATE_STATUS_MUTATION = `
  mutation UpdateStatus($workId: ID!, $state: StatusState!) {
    updateStatus(input: { workId: $workId, state: $state }) {
      clientMutationId
    }
  }
`;
