// DeskGuard Simulated Database State

export const initialDesks = [
  // Floor 1 (Desks A-1 to A-24)
  { id: 'A-1', floor: 1, zone: 'Silent Zone', hasCharging: true, nearWindow: true, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'A-2', floor: 1, zone: 'Silent Zone', hasCharging: true, nearWindow: false, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'A-3', floor: 1, zone: 'Silent Zone', hasCharging: false, nearWindow: true, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'A-4', floor: 1, zone: 'Silent Zone', hasCharging: false, nearWindow: false, status: 'occupied', currentUserId: 'student_2', sessionStart: '2026-06-13T14:30:00Z', awayStart: null, lastPresenceCheck: null },
  { id: 'A-5', floor: 1, zone: 'Silent Zone', hasCharging: true, nearWindow: true, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'A-6', floor: 1, zone: 'Silent Zone', hasCharging: false, nearWindow: false, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'A-7', floor: 1, zone: 'Silent Zone', hasCharging: true, nearWindow: true, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'A-8', floor: 1, zone: 'Silent Zone', hasCharging: false, nearWindow: false, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  
  { id: 'A-9', floor: 1, zone: 'Window Zone', hasCharging: true, nearWindow: true, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'A-10', floor: 1, zone: 'Window Zone', hasCharging: true, nearWindow: true, status: 'away', currentUserId: 'student_3', sessionStart: '2026-06-13T15:00:00Z', awayStart: '2026-06-13T16:10:00Z', lastPresenceCheck: null },
  { id: 'A-11', floor: 1, zone: 'Window Zone', hasCharging: false, nearWindow: true, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'A-12', floor: 1, zone: 'Window Zone', hasCharging: false, nearWindow: true, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'A-13', floor: 1, zone: 'Window Zone', hasCharging: true, nearWindow: true, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'A-14', floor: 1, zone: 'Window Zone', hasCharging: false, nearWindow: true, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'A-15', floor: 1, zone: 'Window Zone', hasCharging: true, nearWindow: true, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'A-16', floor: 1, zone: 'Window Zone', hasCharging: false, nearWindow: true, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  
  { id: 'A-17', floor: 1, zone: 'Regular Study', hasCharging: true, nearWindow: false, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'A-18', floor: 1, zone: 'Regular Study', hasCharging: false, nearWindow: false, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'A-19', floor: 1, zone: 'Regular Study', hasCharging: true, nearWindow: false, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'A-20', floor: 1, zone: 'Regular Study', hasCharging: false, nearWindow: false, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  
  { id: 'A-21', floor: 1, zone: 'Group Study', hasCharging: true, nearWindow: true, status: 'occupied', currentUserId: 'student_4', sessionStart: '2026-06-13T15:45:00Z', awayStart: null, lastPresenceCheck: null },
  { id: 'A-22', floor: 1, zone: 'Group Study', hasCharging: true, nearWindow: false, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'A-23', floor: 1, zone: 'Group Study', hasCharging: false, nearWindow: true, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'A-24', floor: 1, zone: 'Group Study', hasCharging: true, nearWindow: false, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },

  // Floor 2 (Desks B-1 to B-24)
  { id: 'B-1', floor: 2, zone: 'Silent Zone', hasCharging: true, nearWindow: true, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'B-2', floor: 2, zone: 'Silent Zone', hasCharging: true, nearWindow: false, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'B-3', floor: 2, zone: 'Silent Zone', hasCharging: false, nearWindow: true, status: 'occupied', currentUserId: 'student_5', sessionStart: '2026-06-13T16:00:00Z', awayStart: null, lastPresenceCheck: null },
  { id: 'B-4', floor: 2, zone: 'Silent Zone', hasCharging: false, nearWindow: false, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'B-5', floor: 2, zone: 'Silent Zone', hasCharging: true, nearWindow: true, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'B-6', floor: 2, zone: 'Silent Zone', hasCharging: false, nearWindow: false, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'B-7', floor: 2, zone: 'Silent Zone', hasCharging: true, nearWindow: true, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'B-8', floor: 2, zone: 'Silent Zone', hasCharging: false, nearWindow: false, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  
  { id: 'B-9', floor: 2, zone: 'Window Zone', hasCharging: true, nearWindow: true, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'B-10', floor: 2, zone: 'Window Zone', hasCharging: true, nearWindow: true, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'B-11', floor: 2, zone: 'Window Zone', hasCharging: false, nearWindow: true, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'B-12', floor: 2, zone: 'Window Zone', hasCharging: false, nearWindow: true, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'B-13', floor: 2, zone: 'Window Zone', hasCharging: true, nearWindow: true, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'B-14', floor: 2, zone: 'Window Zone', hasCharging: false, nearWindow: true, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'B-15', floor: 2, zone: 'Window Zone', hasCharging: true, nearWindow: true, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'B-16', floor: 2, zone: 'Window Zone', hasCharging: false, nearWindow: true, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  
  { id: 'B-17', floor: 2, zone: 'Regular Study', hasCharging: true, nearWindow: false, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'B-18', floor: 2, zone: 'Regular Study', hasCharging: false, nearWindow: false, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'B-19', floor: 2, zone: 'Regular Study', hasCharging: true, nearWindow: false, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'B-20', floor: 2, zone: 'Regular Study', hasCharging: false, nearWindow: false, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  
  { id: 'B-21', floor: 2, zone: 'Group Study', hasCharging: true, nearWindow: true, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'B-22', floor: 2, zone: 'Group Study', hasCharging: true, nearWindow: false, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'B-23', floor: 2, zone: 'Group Study', hasCharging: false, nearWindow: true, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
  { id: 'B-24', floor: 2, zone: 'Group Study', hasCharging: true, nearWindow: false, status: 'available', currentUserId: null, sessionStart: null, awayStart: null, lastPresenceCheck: null },
];

export const initialUsers = {
  admin: {
    user_id: 'admin',
    name: 'Admin',
    email: 'admin@library.edu',
    password: '9105',
    role: 'librarian',
    department: 'Library Administration'
  },
  parth: {
    user_id: 'parth',
    name: 'Parth',
    email: 'parth@library.edu',
    password: '9105',
    role: 'student',
    department: 'Computer Science',
    studyStreak: 10,
    studyPoints: 420
  },
  student_1: {
    user_id: 'student_1',
    name: 'Alice Smith',
    email: 'alice@library.edu',
    password: 'password',
    role: 'student',
    department: 'Computer Science',
    studyStreak: 5,
    studyPoints: 420
  },
  student_2: { user_id: 'student_2', name: 'Bob Johnson', email: 'bob@library.edu', password: 'password', role: 'student', department: 'Mechanical Eng', studyStreak: 2, studyPoints: 120 },
  student_3: { user_id: 'student_3', name: 'Charlie Green', email: 'charlie@library.edu', password: 'password', role: 'student', department: 'Economics', studyStreak: 0, studyPoints: 80 },
  student_4: { user_id: 'student_4', name: 'David Lee', email: 'david@library.edu', password: 'password', role: 'student', department: 'Biology', studyStreak: 12, studyPoints: 950 },
  student_5: { user_id: 'student_5', name: 'Eva Martinez', email: 'eva@library.edu', password: 'password', role: 'student', department: 'Literature', studyStreak: 4, studyPoints: 310 },
  
  librarian_1: {
    user_id: 'librarian_1',
    name: 'Mr. Dewey',
    email: 'dewey@library.edu',
    password: 'password',
    role: 'librarian',
    department: 'Library Administration'
  }
};

export const initialViolations = [
  { violation_id: 'v1', user_id: 'student_3', reason: 'Excess away duration (exceeded 20 mins)', score: 3, timestamp: '2026-06-12T15:20:00Z' },
  { violation_id: 'v2', user_id: 'student_3', reason: 'Abandoned session (left without releasing seat)', score: 10, timestamp: '2026-06-13T10:15:00Z' },
  { violation_id: 'v3', user_id: 'student_2', reason: 'Ignored presence verification prompt', score: 5, timestamp: '2026-06-13T11:30:00Z' },
  { violation_id: 'v4', user_id: 'student_3', reason: 'Repeated desk hoarding alert ignore', score: 10, timestamp: '2026-06-13T12:00:00Z' },
];

export const initialRewards = [
  { badge_id: 'focus_master', name: 'Focus Master', description: 'Completed a continuous 4-hour study session', unlocked: true, icon: 'Zap' },
  { badge_id: 'library_champion', name: 'Library Champion', description: 'Zero violations for 30 consecutive days', unlocked: false, icon: 'Shield' },
  { badge_id: 'consistent_scholar', name: 'Consistent Scholar', description: 'Maintained a 5-day study streak', unlocked: true, icon: 'Award' },
  { badge_id: 'night_owl', name: 'Night Owl', description: 'Studied past 10 PM', unlocked: false, icon: 'Moon' }
];

export const initialNotifications = [
  { id: 'n1', user_id: 'student_1', message: 'Welcome to DeskGuard! Find an available desk in the Live Seat Map to get started.', time: '10 mins ago', type: 'system', pinned: true },
  { id: 'n2', user_id: 'student_1', message: 'Smart recommendation: Desk A-1 is silent, near a window, and has charging available.', time: '5 mins ago', type: 'ai', pinned: true }
];

export function calculateHoardingScore(userId, violationsList) {
  return violationsList
    .filter(v => v.user_id === userId)
    .reduce((acc, current) => acc + current.score, 0);
}

export function getRiskLevel(score) {
  if (score <= 10) return { label: 'Low Risk', color: '#2E7D32', class: 'risk-low' };
  if (score <= 20) return { label: 'Medium Risk', color: '#EF6C00', class: 'risk-medium' };
  return { label: 'High Risk', color: '#C62828', class: 'risk-high' };
}
