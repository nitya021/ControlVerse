-- ControlVerse Database Migration Schema

CREATE DATABASE IF NOT EXISTS controlverse_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE controlverse_db;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(191) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. User Focus Controls Settings Table
CREATE TABLE IF NOT EXISTS user_focus_settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    hide_shorts BOOLEAN DEFAULT TRUE,
    hide_recommended_videos BOOLEAN DEFAULT TRUE,
    hide_home_feed BOOLEAN DEFAULT FALSE,
    hide_comments BOOLEAN DEFAULT TRUE,
    disable_autoplay BOOLEAN DEFAULT TRUE,
    hide_endscreen BOOLEAN DEFAULT TRUE,
    hide_trending BOOLEAN DEFAULT TRUE,
    hide_related BOOLEAN DEFAULT TRUE,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Educational Topics Table
CREATE TABLE IF NOT EXISTS topics (
    id INT AUTO_INCREMENT PRIMARY KEY,
    topic_name VARCHAR(191) NOT NULL UNIQUE,
    display_name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. User Learning Interests Table (Maps Users to explicitly searched topics)
CREATE TABLE IF NOT EXISTS learning_interests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    topic_id INT NOT NULL,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY user_topic_unique (user_id, topic_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Search Query History
CREATE TABLE IF NOT EXISTS search_histories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    raw_query VARCHAR(255) NOT NULL,
    searched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. Videos Cache (Cache YouTube API response metadata to preserve daily API quota limits)
CREATE TABLE IF NOT EXISTS videos_cache (
    id INT AUTO_INCREMENT PRIMARY KEY,
    source VARCHAR(50) DEFAULT 'youtube',
    source_id VARCHAR(255) NOT NULL,
    topic_id INT NOT NULL,
    title VARCHAR(500) NOT NULL,
    description TEXT,
    thumbnail_url VARCHAR(500),
    channel_title VARCHAR(255),
    duration VARCHAR(50) DEFAULT '',
    published_at DATETIME NULL,
    cached_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY source_topic_unique (source, source_id, topic_id),
    FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
