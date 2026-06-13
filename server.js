import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import dns from 'dns';

// Force Node.js to use public DNS servers to resolve Atlas SRV cluster hostname successfully
dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

// Connect to MongoDB
mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB Atlas');
    seedDatabase();
  })
  .catch((err) => {
    console.error('MongoDB Connection Error:', err);
  });

// --- MONGOOSE MODELS ---

const UserSchema = new mongoose.Schema({
  user_id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  password: { type: String, required: true },
  role: { type: String, required: true },
  department: { type: String, required: true },
  studyStreak: { type: Number, default: 0 },
  studyPoints: { type: Number, default: 0 },
  hoardingScore: { type: Number, default: 0 }
});
const User = mongoose.model('User', UserSchema);

const DeskSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  floor: { type: Number, required: true },
  zone: { type: String, required: true },
  hasCharging: { type: Boolean, default: false },
  nearWindow: { type: Boolean, default: false },
  status: { type: String, default: 'available' }, // available, occupied, away
  currentUserId: { type: String, default: null },
  sessionStart: { type: Date, default: null },
  awayStart: { type: Date, default: null },
  isVerified: { type: Boolean, default: false },
  qrTimeoutSecondsLeft: { type: Number, default: 0 },
  presenceCheckSecondsLeft: { type: Number, default: null }, // null if no check active, otherwise count
  presenceCheckStart: { type: Date, default: null }
});

async function updateUserHoardingScore(userId) {
  try {
    const violations = await Violation.find({ user_id: userId });
    const score = violations.reduce((acc, v) => acc + v.score, 0);
    await User.findOneAndUpdate({ user_id: userId }, { hoardingScore: score });
  } catch (err) {
    console.error(`Error updating hoarding score for user ${userId}:`, err);
  }
}
const Desk = mongoose.model('Desk', DeskSchema);

const ViolationSchema = new mongoose.Schema({
  violation_id: { type: String, required: true, unique: true },
  user_id: { type: String, required: true },
  reason: { type: String, required: true },
  score: { type: Number, required: true },
  timestamp: { type: Date, default: Date.now }
});
const Violation = mongoose.model('Violation', ViolationSchema);

const RewardSchema = new mongoose.Schema({
  badge_id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  description: { type: String, required: true },
  unlocked: { type: Boolean, default: false },
  icon: { type: String, required: true }
});
const Reward = mongoose.model('Reward', RewardSchema);

const NotificationSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  user_id: { type: String, required: true },
  message: { type: String, required: true },
  time: { type: String, required: true },
  type: { type: String, default: 'system' }, // system, ai, enforcement_release
  deskId: { type: String, default: null },
  pinned: { type: Boolean, default: true }
});
const Notification = mongoose.model('Notification', NotificationSchema);

// --- SEED DATABASE ---

async function seedDatabase() {
  try {
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('Seeding initial users...');
      const initialUsers = [
        { user_id: 'admin', name: 'Admin', email: 'admin@library.edu', password: '9105', role: 'librarian', department: 'Library Administration' },
        { user_id: 'parth', name: 'Parth', email: 'parth@library.edu', password: '9105', role: 'student', department: 'Computer Science', studyStreak: 10, studyPoints: 420 },
        { user_id: 'student_1', name: 'Alice Smith', email: 'alice@library.edu', password: 'password', role: 'student', department: 'Computer Science', studyStreak: 5, studyPoints: 420 },
        { user_id: 'student_2', name: 'Bob Johnson', email: 'bob@library.edu', password: 'password', role: 'student', department: 'Mechanical Eng', studyStreak: 2, studyPoints: 120 },
        { user_id: 'student_3', name: 'Charlie Green', email: 'charlie@library.edu', password: 'password', role: 'student', department: 'Economics', studyStreak: 0, studyPoints: 80 },
        { user_id: 'student_4', name: 'David Lee', email: 'david@library.edu', password: 'password', role: 'student', department: 'Biology', studyStreak: 12, studyPoints: 950 },
        { user_id: 'student_5', name: 'Eva Martinez', email: 'eva@library.edu', password: 'password', role: 'student', department: 'Literature', studyStreak: 4, studyPoints: 310 },
        { user_id: 'librarian_1', name: 'Mr. Dewey', email: 'dewey@library.edu', password: 'password', role: 'librarian', department: 'Library Administration' }
      ];
      await User.insertMany(initialUsers);
    }

    const deskCount = await Desk.countDocuments();
    if (deskCount === 0) {
      console.log('Seeding initial desks...');
      const initialDesks = [];
      // Floor 1 (Desks A-1 to A-24)
      for (let i = 1; i <= 24; i++) {
        let zone = 'Regular Study';
        if (i <= 8) zone = 'Silent Zone';
        else if (i <= 16) zone = 'Window Zone';
        else if (i >= 21) zone = 'Group Study';

        initialDesks.push({
          id: `A-${i}`,
          floor: 1,
          zone,
          hasCharging: i % 2 === 1,
          nearWindow: i <= 8 ? i % 2 === 1 : (i <= 16 ? true : i % 2 === 1),
          status: i === 4 ? 'occupied' : (i === 10 ? 'away' : (i === 21 ? 'occupied' : 'available')),
          currentUserId: i === 4 ? 'student_2' : (i === 10 ? 'student_3' : (i === 21 ? 'student_4' : null)),
          sessionStart: i === 4 ? new Date('2026-06-13T14:30:00Z') : (i === 10 ? new Date('2026-06-13T15:00:00Z') : (i === 21 ? new Date('2026-06-13T15:45:00Z') : null)),
          awayStart: i === 10 ? new Date('2026-06-13T16:10:00Z') : null,
          isVerified: i === 4 || i === 21,
          qrTimeoutSecondsLeft: 0,
          presenceCheckSecondsLeft: null
        });
      }
      // Floor 2 (Desks B-1 to B-24)
      for (let i = 1; i <= 24; i++) {
        let zone = 'Regular Study';
        if (i <= 8) zone = 'Silent Zone';
        else if (i <= 16) zone = 'Window Zone';
        else if (i >= 21) zone = 'Group Study';

        initialDesks.push({
          id: `B-${i}`,
          floor: 2,
          zone,
          hasCharging: i % 2 === 1,
          nearWindow: i <= 8 ? i % 2 === 1 : (i <= 16 ? true : i % 2 === 1),
          status: i === 3 ? 'occupied' : 'available',
          currentUserId: i === 3 ? 'student_5' : null,
          sessionStart: i === 3 ? new Date('2026-06-13T16:00:00Z') : null,
          awayStart: null,
          isVerified: true,
          qrTimeoutSecondsLeft: 0,
          presenceCheckSecondsLeft: null
        });
      }
      await Desk.insertMany(initialDesks);
    }

    const violationCount = await Violation.countDocuments();
    if (violationCount === 0) {
      console.log('Seeding initial violations...');
      const initialViolations = [
        { violation_id: 'v1', user_id: 'student_3', reason: 'Excess away duration (exceeded 20 mins)', score: 3, timestamp: new Date('2026-06-12T15:20:00Z') },
        { violation_id: 'v2', user_id: 'student_3', reason: 'Abandoned session (left without releasing seat)', score: 10, timestamp: new Date('2026-06-13T10:15:00Z') },
        { violation_id: 'v3', user_id: 'student_2', reason: 'Ignored presence verification prompt', score: 5, timestamp: new Date('2026-06-13T11:30:00Z') },
        { violation_id: 'v4', user_id: 'student_3', reason: 'Repeated desk hoarding alert ignore', score: 10, timestamp: new Date('2026-06-13T12:00:00Z') }
      ];
      await Violation.insertMany(initialViolations);
    }

    const rewardCount = await Reward.countDocuments();
    if (rewardCount === 0) {
      console.log('Seeding initial rewards...');
      const initialRewards = [
        { badge_id: 'focus_master', name: 'Focus Master', description: 'Completed a continuous 4-hour study session', unlocked: true, icon: 'Zap' },
        { badge_id: 'library_champion', name: 'Library Champion', description: 'Zero violations for 30 consecutive days', unlocked: false, icon: 'Shield' },
        { badge_id: 'consistent_scholar', name: 'Consistent Scholar', description: 'Maintained a 5-day study streak', unlocked: true, icon: 'Award' },
        { badge_id: 'night_owl', name: 'Night Owl', description: 'Studied past 10 PM', unlocked: false, icon: 'Moon' }
      ];
      await Reward.insertMany(initialRewards);
    }

    const notificationCount = await Notification.countDocuments();
    if (notificationCount === 0) {
      console.log('Seeding initial notifications...');
      const initialNotifications = [
        { id: 'n1', user_id: 'student_1', message: 'Welcome to DeskGuard! Find an available desk in the Live Seat Map to get started.', time: '10 mins ago', type: 'system', pinned: true },
        { id: 'n2', user_id: 'student_1', message: 'Smart recommendation: Desk A-1 is silent, near a window, and has charging available.', time: '5 mins ago', type: 'ai', pinned: true }
      ];
      await Notification.insertMany(initialNotifications);
    }
    
    // Seed/recalculate hoardingScore for all seeded users
    const allUsers = await User.find({});
    for (const u of allUsers) {
      await updateUserHoardingScore(u.user_id);
    }

    console.log('Database initialized and seeded successfully.');
  } catch (error) {
    console.error('Error seeding database:', error);
  }
}

// Helper helper: Format users list into a keyed object for React state
async function getFormattedUsers() {
  const users = await User.find({});
  const usersObj = {};
  users.forEach(u => {
    usersObj[u.user_id] = u;
  });
  return usersObj;
}

// --- API ENDPOINTS ---

// Get complete database state
app.get('/api/state', async (req, res) => {
  try {
    const desks = await Desk.find({}).sort({ id: 1 });
    const users = await getFormattedUsers();
    const violations = await Violation.find({}).sort({ timestamp: -1 });
    const notifications = await Notification.find({}).sort({ id: -1 });
    const rewards = await Reward.find({});
    
    res.json({ desks, users, violations, notifications, rewards });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Authentication log in
app.post('/api/auth/login', async (req, res) => {
  try {
    const { emailOrUsername, password, role } = req.body;
    const user = await User.findOne({
      $and: [
        { $or: [{ email: emailOrUsername }, { user_id: emailOrUsername }] },
        { role: role }
      ]
    });

    if (!user) {
      return res.status(404).json({ error: `No ${role} account found with that email/username.` });
    }

    if (user.password !== password) {
      return res.status(401).json({ error: 'Incorrect password.' });
    }

    res.json({ success: true, user_id: user.user_id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Authentication signup
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, department, password } = req.body;

    const emailExists = await User.findOne({ email });
    if (emailExists) {
      return res.status(400).json({ error: 'An account with this email already exists.' });
    }

    const newUserId = `student_${Date.now()}`;
    const newStudent = new User({
      user_id: newUserId,
      name,
      email,
      password,
      role: 'student',
      department,
      studyStreak: 0,
      studyPoints: 100
    });

    await newStudent.save();
    res.json({ success: true, user_id: newUserId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Book a desk
app.post('/api/desks/book', async (req, res) => {
  try {
    const { deskId, userId } = req.body;
    const desk = await Desk.findOne({ id: deskId });
    if (!desk || desk.status !== 'available') {
      return res.status(400).json({ error: 'Desk is not available.' });
    }

    desk.status = 'occupied';
    desk.currentUserId = userId;
    desk.sessionStart = new Date();
    desk.isVerified = false;
    desk.qrTimeoutSecondsLeft = 180; // 3 minutes to verify presence

    await desk.save();

    // Add alert notification
    const note = new Notification({
      id: `n-${Date.now()}`,
      user_id: userId,
      message: `Desk ${deskId} booked. Please scan the QR check-in code within 3 minutes to verify occupancy.`,
      time: 'Just now',
      type: 'system',
      pinned: true
    });
    await note.save();

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Release a desk
app.post('/api/desks/release', async (req, res) => {
  try {
    const { deskId, wasTimeout, violationScore, violationReason } = req.body;
    const desk = await Desk.findOne({ id: deskId });
    if (!desk) return res.status(404).json({ error: 'Desk not found.' });

    const occupantId = desk.currentUserId;

    desk.status = 'available';
    desk.currentUserId = null;
    desk.sessionStart = null;
    desk.awayStart = null;
    desk.isVerified = false;
    desk.qrTimeoutSecondsLeft = 0;
    desk.presenceCheckSecondsLeft = null;
    desk.presenceCheckStart = null;

    await desk.save();

    if (occupantId) {
      if (wasTimeout) {
        // Apply violation
        const violation = new Violation({
          violation_id: `v-${Date.now()}`,
          user_id: occupantId,
          reason: violationReason || 'Enforcement Timeout',
          score: violationScore || 5,
          timestamp: new Date()
        });
        await violation.save();
        await updateUserHoardingScore(occupantId);

        const note = new Notification({
          id: `n-${Date.now()}`,
          user_id: occupantId,
          message: `Enforcement Release: Desk ${deskId} has been automatically released because you did not confirm your presence in time. (+${violationScore} violation pts)`,
          time: 'Just now',
          type: 'enforcement_release',
          deskId: deskId,
          pinned: true
        });
        await note.save();
      } else {
        // Clean release reward points
        const user = await User.findOne({ user_id: occupantId });
        if (user) {
          user.studyPoints += 20;
          await user.save();
        }

        const note = new Notification({
          id: `n-${Date.now()}`,
          user_id: occupantId,
          message: `Study session completed cleanly! Unlocked +20 study reward points. Badge progress saved.`,
          time: 'Just now',
          type: 'system',
          pinned: true
        });
        await note.save();
      }
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start Away mode
app.post('/api/desks/start-away', async (req, res) => {
  try {
    const { deskId } = req.body;
    const desk = await Desk.findOne({ id: deskId });
    if (!desk || desk.status !== 'occupied') {
      return res.status(400).json({ error: 'Desk session is not active.' });
    }

    desk.status = 'away';
    desk.awayStart = new Date();
    desk.qrTimeoutSecondsLeft = 1200; // 20 minutes (1200s)

    await desk.save();

    if (desk.currentUserId) {
      const note = new Notification({
        id: `n-${Date.now()}`,
        user_id: desk.currentUserId,
        message: `Away mode activated. You have 20 minutes to return to Desk ${deskId} before it automatically releases.`,
        time: 'Just now',
        type: 'system',
        pinned: true
      });
      await note.save();
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Return from Away mode
app.post('/api/desks/return-away', async (req, res) => {
  try {
    const { deskId } = req.body;
    const desk = await Desk.findOne({ id: deskId });
    if (!desk || desk.status !== 'away') {
      return res.status(400).json({ error: 'Desk is not in away status.' });
    }

    desk.status = 'occupied';
    desk.awayStart = null;
    desk.qrTimeoutSecondsLeft = 0;

    await desk.save();

    if (desk.currentUserId) {
      const note = new Notification({
        id: `n-${Date.now()}`,
        user_id: desk.currentUserId,
        message: `Welcome back! Away mode deactivated. Study session resumed at Desk ${deskId}.`,
        time: 'Just now',
        type: 'system',
        pinned: true
      });
      await note.save();
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// QR Check-in verification
app.post('/api/desks/verify-qr', async (req, res) => {
  try {
    const { deskId, userId } = req.body;
    let desk = await Desk.findOne({ id: deskId });

    if (!desk) {
      return res.status(404).json({ error: 'Desk not found.' });
    }

    // Auto book + verify case (direct QR scan when vacant)
    if (desk.status === 'available') {
      desk.status = 'occupied';
      desk.currentUserId = userId;
      desk.sessionStart = new Date();
      desk.isVerified = true;
      desk.qrTimeoutSecondsLeft = 0;
      await desk.save();

      const note = new Notification({
        id: `n-${Date.now()}`,
        user_id: userId,
        message: `Auto-booked and verified Desk ${deskId}! Enjoy your study session.`,
        time: 'Just now',
        type: 'system',
        pinned: true
      });
      await note.save();
    } else if (desk.currentUserId === userId) {
      desk.isVerified = true;
      desk.qrTimeoutSecondsLeft = 0;
      await desk.save();

      const note = new Notification({
        id: `n-${Date.now()}`,
        user_id: userId,
        message: `Desk check-in verified! Thank you for validating your presence at Desk ${deskId}.`,
        time: 'Just now',
        type: 'system',
        pinned: true
      });
      await note.save();
    } else {
      return res.status(400).json({ error: 'Desk is occupied by another occupant.' });
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Librarian triggers presence check verification prompt
app.post('/api/desks/trigger-verify', async (req, res) => {
  try {
    const { deskId } = req.body;
    const desk = await Desk.findOne({ id: deskId });
    if (!desk || desk.status === 'available') {
      return res.status(400).json({ error: 'Desk is vacant or not found.' });
    }

    desk.presenceCheckSecondsLeft = 30; // 30s countdown to verify presence
    desk.presenceCheckStart = new Date();
    await desk.save();

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Student confirms presence prompt response
app.post('/api/desks/confirm-presence', async (req, res) => {
  try {
    const { deskId } = req.body;
    const desk = await Desk.findOne({ id: deskId });
    if (!desk) return res.status(404).json({ error: 'Desk not found.' });

    desk.presenceCheckSecondsLeft = null;
    desk.presenceCheckStart = null;
    await desk.save();

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Librarian resets desk reservation (override release)
app.post('/api/desks/reset', async (req, res) => {
  try {
    const { deskId } = req.body;
    const desk = await Desk.findOne({ id: deskId });
    if (!desk) return res.status(404).json({ error: 'Desk not found.' });

    const occupantId = desk.currentUserId;

    desk.status = 'available';
    desk.currentUserId = null;
    desk.sessionStart = null;
    desk.awayStart = null;
    desk.isVerified = false;
    desk.qrTimeoutSecondsLeft = 0;
    desk.presenceCheckSecondsLeft = null;
    desk.presenceCheckStart = null;

    await desk.save();

    if (occupantId) {
      // Add penalty violation
      const violation = new Violation({
        violation_id: `v-${Date.now()}`,
        user_id: occupantId,
        reason: 'Manually cleared by librarian (Suspected bag-hoarding / long inactivity)',
        score: 5,
        timestamp: new Date()
      });
      await violation.save();
      await updateUserHoardingScore(occupantId);

      const note = new Notification({
        id: `n-${Date.now()}`,
        user_id: occupantId,
        message: `Librarian override: Your booking at Desk ${deskId} has been manually terminated by Desk Enforcement. (+5 violation pts)`,
        time: 'Just now',
        type: 'system',
        pinned: true
      });
      await note.save();
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Forgive/Clear violations
app.delete('/api/violations/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const violation = await Violation.findOne({ violation_id: id });
    if (violation) {
      const affectedUserId = violation.user_id;
      await Violation.findOneAndDelete({ violation_id: id });
      await updateUserHoardingScore(affectedUserId);
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Send custom librarian warn note
app.post('/api/warnings/send', async (req, res) => {
  try {
    const { studentId, warningText } = req.body;
    const note = new Notification({
      id: `n-${Date.now()}`,
      user_id: studentId,
      message: `LIBRARIAN ALERT: ${warningText}`,
      time: 'Just now',
      type: 'ai',
      pinned: true
    });
    await note.save();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Reset entire database to initial seeds
app.post('/api/state/reset', async (req, res) => {
  try {
    await User.deleteMany({});
    await Desk.deleteMany({});
    await Violation.deleteMany({});
    await Reward.deleteMany({});
    await Notification.deleteMany({});
    
    await seedDatabase();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- BACKGROUND SWEEP DAEMON (RUNS SERVER-SIDE BACKGROUND CRON SCHEDULER) ---

setInterval(async () => {
  try {
    const activeDesks = await Desk.find({ status: { $ne: 'available' } });

    for (const desk of activeDesks) {
      let isChanged = false;

      // 1. QR Check-In Timeout (reservation check-in pending)
      if (!desk.isVerified && desk.status === 'occupied' && desk.sessionStart) {
        const elapsed = Date.now() - new Date(desk.sessionStart).getTime();
        const secondsLeft = Math.max(0, Math.ceil((180000 - elapsed) / 1000));
        
        if (desk.qrTimeoutSecondsLeft !== secondsLeft) {
          desk.qrTimeoutSecondsLeft = secondsLeft;
          isChanged = true;
        }

        if (elapsed >= 180000) {
          console.log(`[DAEMON] Check-in timeout. Releasing Desk ${desk.id}`);
          const occupantId = desk.currentUserId;

          desk.status = 'available';
          desk.currentUserId = null;
          desk.sessionStart = null;
          desk.awayStart = null;
          desk.isVerified = false;
          desk.qrTimeoutSecondsLeft = 0;
          desk.presenceCheckSecondsLeft = null;
          desk.presenceCheckStart = null;
          isChanged = true;

          if (occupantId) {
            const newViolation = new Violation({
              violation_id: `v-${Date.now()}`,
              user_id: occupantId,
              reason: 'Abandoned booking: failed to scan QR code check-in within 3 minutes',
              score: 5,
              timestamp: new Date()
            });
            await newViolation.save();
            await updateUserHoardingScore(occupantId);

            const note = new Notification({
              id: `n-${Date.now()}`,
              user_id: occupantId,
              message: `Enforcement Release: Desk ${desk.id} has been automatically released because you did not scan the QR check-in in time. (+5 violation pts)`,
              time: 'Just now',
              type: 'enforcement_release',
              deskId: desk.id,
              pinned: true
            });
            await note.save();
          }
        }
      }

      // 2. Away Mode Countdown Timer
      if (desk.status === 'away' && desk.awayStart) {
        const elapsed = Date.now() - new Date(desk.awayStart).getTime();
        const secondsLeft = Math.max(0, Math.ceil((1200000 - elapsed) / 1000));

        if (desk.qrTimeoutSecondsLeft !== secondsLeft) {
          desk.qrTimeoutSecondsLeft = secondsLeft;
          isChanged = true;
        }

        if (elapsed >= 1200000) {
          console.log(`[DAEMON] Away duration exceeded. Releasing Desk ${desk.id}`);
          const occupantId = desk.currentUserId;

          desk.status = 'available';
          desk.currentUserId = null;
          desk.sessionStart = null;
          desk.awayStart = null;
          desk.isVerified = false;
          desk.qrTimeoutSecondsLeft = 0;
          desk.presenceCheckSecondsLeft = null;
          desk.presenceCheckStart = null;
          isChanged = true;

          if (occupantId) {
            const newViolation = new Violation({
              violation_id: `v-${Date.now()}`,
              user_id: occupantId,
              reason: 'Excessive away duration: failed to return within 20 minutes limit',
              score: 3,
              timestamp: new Date()
            });
            await newViolation.save();
            await updateUserHoardingScore(occupantId);

            const note = new Notification({
              id: `n-${Date.now()}`,
              user_id: occupantId,
              message: `Enforcement Release: Desk ${desk.id} has been automatically released because you stayed away for more than 20 minutes. (+3 violation pts)`,
              time: 'Just now',
              type: 'enforcement_release',
              deskId: desk.id,
              pinned: true
            });
            await note.save();
          }
        }
      }

      // 3. Presence Verification Countdown Timer
      if (desk.presenceCheckStart) {
        const elapsed = Date.now() - new Date(desk.presenceCheckStart).getTime();
        const secondsLeft = Math.max(0, Math.ceil((30000 - elapsed) / 1000));

        if (desk.presenceCheckSecondsLeft !== secondsLeft) {
          desk.presenceCheckSecondsLeft = secondsLeft;
          isChanged = true;
        }

        if (elapsed >= 30000) {
          console.log(`[DAEMON] Presence audit failed. Releasing Desk ${desk.id}`);
          const occupantId = desk.currentUserId;

          desk.status = 'available';
          desk.currentUserId = null;
          desk.sessionStart = null;
          desk.awayStart = null;
          desk.isVerified = false;
          desk.qrTimeoutSecondsLeft = 0;
          desk.presenceCheckSecondsLeft = null;
          desk.presenceCheckStart = null;
          isChanged = true;

          if (occupantId) {
            const newViolation = new Violation({
              violation_id: `v-${Date.now()}`,
              user_id: occupantId,
              reason: 'Ignored verification prompt: failed to respond to Still Studying presence alert',
              score: 5,
              timestamp: new Date()
            });
            await newViolation.save();
            await updateUserHoardingScore(occupantId);

            const note = new Notification({
              id: `n-${Date.now()}`,
              user_id: occupantId,
              message: `Enforcement Release: Desk ${desk.id} has been automatically released because you did not confirm your presence in time. (+5 violation pts)`,
              time: 'Just now',
              type: 'enforcement_release',
              deskId: desk.id,
              pinned: true
            });
            await note.save();
          }
        }
      }

      if (isChanged) {
        await desk.save();
      }
    }
  } catch (error) {
    console.error('Error in compliance background sweep daemon:', error);
  }
}, 1000); // Check every 5 seconds (simulates timeline ticks)

app.listen(PORT, () => {
  console.log(`DeskGuard API server listening on port ${PORT}`);
});
