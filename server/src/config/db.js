import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'controlverse_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

let pool;
let isDbAvailable = true;

// In-Memory Fallback State (Active when local MySQL server is stopped)
const memoryStore = {
  users: [],
  user_focus_settings: [],
  topics: [],
  learning_interests: [],
  search_histories: [],
  videos_cache: [],
  autoId: 1
};

export async function getPool() {
  if (!pool) {
    pool = mysql.createPool(dbConfig);
  }
  return pool;
}

export async function query(sql, params = []) {
  if (isDbAvailable) {
    try {
      const connection = await getPool();
      const [results] = await connection.execute(sql, params);
      return results;
    } catch (error) {
      if (error.code === 'ECONNREFUSED' || error.code === 'ER_BAD_DB_ERROR' || error.code === 'ER_ACCESS_DENIED_ERROR') {
        console.warn(`[DB Notice] MySQL server connection (${error.code}). Falling back to memory adapter for zero-downtime testing.`);
        isDbAvailable = false;
      } else {
        throw error;
      }
    }
  }

  // --- In-Memory Query Engine Fallback ---
  const sqlTrim = sql.trim().toUpperCase();

  if (sqlTrim.startsWith('INSERT INTO USERS')) {
    const id = memoryStore.autoId++;
    const user = { id, name: params[0], email: params[1], password_hash: params[2], created_at: new Date() };
    memoryStore.users.push(user);
    return { insertId: id };
  }

  if (sqlTrim.startsWith('SELECT * FROM USERS WHERE EMAIL')) {
    const user = memoryStore.users.find(u => u.email === params[0]);
    return user ? [user] : [];
  }

  if (sqlTrim.startsWith('SELECT ID, NAME, EMAIL, CREATED_AT FROM USERS WHERE ID')) {
    const userId = Number(params[0]);
    const user = memoryStore.users.find(u => Number(u.id) === userId);
    return user ? [user] : [];
  }

  if (sqlTrim.startsWith('INSERT INTO USER_FOCUS_SETTINGS') || sqlTrim.includes('USER_FOCUS_SETTINGS')) {
    const userId = Number(params[0] || params[8]);
    if (sqlTrim.startsWith('INSERT')) {
      const existing = memoryStore.user_focus_settings.find(s => Number(s.user_id) === userId);
      if (!existing) {
        memoryStore.user_focus_settings.push({
          id: memoryStore.autoId++,
          user_id: userId,
          hide_shorts: 1, hide_recommended_videos: 1, hide_home_feed: 0,
          hide_comments: 1, disable_autoplay: 1, hide_endscreen: 1,
          hide_trending: 1, hide_related: 1
        });
      }
      return { insertId: 1 };
    }

    if (sqlTrim.startsWith('SELECT * FROM USER_FOCUS_SETTINGS WHERE USER_ID')) {
      const settings = memoryStore.user_focus_settings.find(s => Number(s.user_id) === userId);
      return settings ? [settings] : [];
    }

    if (sqlTrim.startsWith('UPDATE USER_FOCUS_SETTINGS SET')) {
      const targetUserId = Number(params[8]);
      const index = memoryStore.user_focus_settings.findIndex(s => Number(s.user_id) === targetUserId);
      if (index !== -1) {
        memoryStore.user_focus_settings[index] = {
          ...memoryStore.user_focus_settings[index],
          hide_shorts: params[0] ? 1 : 0,
          hide_recommended_videos: params[1] ? 1 : 0,
          hide_home_feed: params[2] ? 1 : 0,
          hide_comments: params[3] ? 1 : 0,
          disable_autoplay: params[4] ? 1 : 0,
          hide_endscreen: params[5] ? 1 : 0,
          hide_trending: params[6] ? 1 : 0,
          hide_related: params[7] ? 1 : 0
        };
      }
      return { affectedRows: 1 };
    }
  }

  if (sqlTrim.startsWith('SELECT * FROM TOPICS WHERE TOPIC_NAME')) {
    const topic = memoryStore.topics.find(t => t.topic_name === params[0]);
    return topic ? [topic] : [];
  }

  if (sqlTrim.startsWith('INSERT INTO TOPICS')) {
    const id = memoryStore.autoId++;
    const topic = { id, topic_name: params[0], display_name: params[1], created_at: new Date() };
    memoryStore.topics.push(topic);
    return { insertId: id };
  }

  if (sqlTrim.startsWith('INSERT INTO LEARNING_INTERESTS')) {
    const userId = Number(params[0]);
    const topicId = Number(params[1]);
    const existingIndex = memoryStore.learning_interests.findIndex(
      i => Number(i.user_id) === userId && Number(i.topic_id) === topicId
    );
    if (existingIndex !== -1) {
      memoryStore.learning_interests[existingIndex].added_at = new Date();
    } else {
      memoryStore.learning_interests.push({
        id: memoryStore.autoId++,
        user_id: userId,
        topic_id: topicId,
        added_at: new Date()
      });
    }
    return { insertId: 1 };
  }

  if (sqlTrim.includes('FROM LEARNING_INTERESTS LI')) {
    const userId = Number(params[0]);
    const interests = memoryStore.learning_interests
      .filter(i => Number(i.user_id) === userId)
      .map(i => {
        const t = memoryStore.topics.find(top => Number(top.id) === Number(i.topic_id));
        return {
          interest_id: i.id,
          added_at: i.added_at,
          topic_id: i.topic_id,
          topic_name: t?.topic_name || 'topic',
          display_name: t?.display_name || 'Topic'
        };
      });
    return interests;
  }

  if (sqlTrim.startsWith('DELETE FROM LEARNING_INTERESTS')) {
    const interestId = Number(params[0]);
    const userId = Number(params[1]);
    memoryStore.learning_interests = memoryStore.learning_interests.filter(
      i => !(Number(i.id) === interestId && Number(i.user_id) === userId)
    );
    return { affectedRows: 1 };
  }

  if (sqlTrim.startsWith('INSERT INTO SEARCH_HISTORIES')) {
    memoryStore.search_histories.push({
      id: memoryStore.autoId++,
      user_id: Number(params[0]),
      raw_query: params[1],
      searched_at: new Date()
    });
    return { insertId: 1 };
  }

  if (sqlTrim.startsWith('INSERT INTO VIDEOS_CACHE')) {
    const source = params[0] || 'youtube';
    const sourceId = String(params[1]);
    const topicId = Number(params[2]);

    const existingIndex = memoryStore.videos_cache.findIndex(
      v => v.source === source && v.source_id === sourceId && Number(v.topic_id) === topicId
    );

    if (existingIndex !== -1) {
      memoryStore.videos_cache[existingIndex] = {
        ...memoryStore.videos_cache[existingIndex],
        title: params[3],
        description: params[4] || '',
        thumbnail_url: params[5] || '',
        channel_title: params[6] || '',
        duration: params[7] || '',
        published_at: params[8] || null,
        cached_at: new Date()
      };
      return { insertId: memoryStore.videos_cache[existingIndex].id };
    } else {
      const video = {
        id: memoryStore.autoId++,
        source,
        source_id: sourceId,
        topic_id: topicId,
        title: params[3],
        description: params[4] || '',
        thumbnail_url: params[5] || '',
        channel_title: params[6] || '',
        duration: params[7] || '',
        published_at: params[8] || null,
        cached_at: new Date()
      };
      memoryStore.videos_cache.push(video);
      return { insertId: video.id };
    }
  }

  if (sqlTrim.includes('FROM VIDEOS_CACHE VC')) {
    const targetTopicIds = params.map(Number);
    const videos = memoryStore.videos_cache
      .filter(v => targetTopicIds.includes(Number(v.topic_id)))
      .map(v => {
        const t = memoryStore.topics.find(top => Number(top.id) === Number(v.topic_id));
        return { ...v, topic_display_name: t?.display_name || 'Topic' };
      });
    return videos;
  }

  return [];
}

export default {
  getPool,
  query
};
