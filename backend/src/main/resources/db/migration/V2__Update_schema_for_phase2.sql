-- Phase 2スキーマ更新
-- AGENTS.mdルール遵守: データベーススキーマ改善

-- 既存テーブルの更新
ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url VARCHAR(255);
ALTER TABLE teams ADD COLUMN IF NOT EXISTS description TEXT;

-- team_membersテーブルの改善
ALTER TABLE team_members ADD COLUMN IF NOT EXISTS id UUID PRIMARY KEY DEFAULT gen_random_uuid();
ALTER TABLE team_members ADD CONSTRAINT IF NOT EXISTS chk_team_member_role CHECK (role IN ('ADMIN', 'MEMBER'));

-- boardsテーブルからcreated_by削除（teamベース）
ALTER TABLE boards DROP COLUMN IF EXISTS created_by;

-- cardsテーブルの改善
ALTER TABLE cards RENAME COLUMN assigned_to TO assignee_id;
ALTER TABLE cards ADD COLUMN IF NOT EXISTS position INTEGER NOT NULL DEFAULT 0;
ALTER TABLE cards ADD CONSTRAINT IF NOT EXISTS chk_card_priority CHECK (priority IN ('HIGH', 'MEDIUM', 'LOW'));
ALTER TABLE cards ALTER COLUMN priority SET DEFAULT 'MEDIUM';

-- 一意制約追加
ALTER TABLE columns ADD CONSTRAINT IF NOT EXISTS uk_columns_board_position UNIQUE(board_id, position);
ALTER TABLE cards ADD CONSTRAINT IF NOT EXISTS uk_cards_column_position UNIQUE(column_id, position);

-- インデックス作成（パフォーマンス最適化）
CREATE INDEX IF NOT EXISTS idx_teams_created_by ON teams(created_by);
CREATE INDEX IF NOT EXISTS idx_team_members_team_id ON team_members(team_id);
CREATE INDEX IF NOT EXISTS idx_team_members_user_id ON team_members(user_id);
CREATE INDEX IF NOT EXISTS idx_boards_team_id ON boards(team_id);
CREATE INDEX IF NOT EXISTS idx_columns_board_id ON columns(board_id);
CREATE INDEX IF NOT EXISTS idx_columns_position ON columns(board_id, position);
CREATE INDEX IF NOT EXISTS idx_cards_column_id ON cards(column_id);
CREATE INDEX IF NOT EXISTS idx_cards_assignee_id ON cards(assignee_id);
CREATE INDEX IF NOT EXISTS idx_cards_created_by ON cards(created_by);
CREATE INDEX IF NOT EXISTS idx_cards_position ON cards(column_id, position);
CREATE INDEX IF NOT EXISTS idx_cards_due_date ON cards(due_date) WHERE due_date IS NOT NULL;




