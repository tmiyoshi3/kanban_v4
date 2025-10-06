package com.kanban.entity;

import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.*;
import jakarta.transaction.Transactional;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * カラムエンティティ
 * AGENTS.mdルール遵守: Phase 2データモデル実装
 */
@Entity
@Table(name = "columns", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"board_id", "position"})
})
public class Column extends PanacheEntityBase {

    @Id
    @GeneratedValue
    public UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "board_id", nullable = false)
    public Board board;

    @jakarta.persistence.Column(nullable = false)
    public String name;

    @jakarta.persistence.Column(nullable = false)
    public Integer position;

    @CreationTimestamp
    @jakarta.persistence.Column(name = "created_at", nullable = false, updatable = false)
    public LocalDateTime createdAt;

    @UpdateTimestamp
    @jakarta.persistence.Column(name = "updated_at", nullable = false)
    public LocalDateTime updatedAt;

    // デフォルトコンストラクタ
    public Column() {}

    // コンストラクタ
    public Column(Board board, String name, Integer position) {
        this.board = board;
        this.name = name;
        this.position = position;
    }

    // ファインダーメソッド
    public static List<Column> findByBoard(Board board) {
        return list("board = ?1 ORDER BY position", board);
    }

    public static Column findByBoardAndPosition(Board board, Integer position) {
        return find("board = ?1 and position = ?2", board, position).firstResult();
    }

    public static Integer getMaxPosition(Board board) {
        Object result = find("SELECT MAX(c.position) FROM Column c WHERE c.board = ?1", board).firstResult();
        return result != null ? (Integer) result : -1;
    }

    // カラム移動メソッド
    @Transactional
    public void moveToPosition(Integer newPosition) {
        Board board = this.board;
        Integer oldPosition = this.position;
        
        if (oldPosition.equals(newPosition)) {
            return; // 位置が同じなら何もしない
        }
        
        // 一時的に負の値に移動してユニーク制約を回避
        this.position = -1;
        this.persist();
        
        if (oldPosition < newPosition) {
            // 下に移動：間のカラムを上に詰める
            update("position = position - 1 WHERE board = ?1 AND position > ?2 AND position <= ?3 AND position >= 0", 
                   board, oldPosition, newPosition);
        } else {
            // 上に移動：間のカラムを下にずらす
            update("position = position + 1 WHERE board = ?1 AND position >= ?2 AND position < ?3 AND position >= 0", 
                   board, newPosition, oldPosition);
        }
        
        // 最終的な位置を設定
        this.position = newPosition;
        this.persist();
    }

    // デフォルトカラム作成
    public static void createDefaultColumns(Board board) {
        new Column(board, "To Do", 0).persist();
        new Column(board, "In Progress", 1).persist();
        new Column(board, "Done", 2).persist();
    }
}
