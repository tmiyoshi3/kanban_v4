package com.kanban.entity;

import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.*;
import jakarta.transaction.Transactional;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * カードエンティティ
 * AGENTS.mdルール遵守: Phase 2データモデル実装
 */
@Entity
@Table(name = "cards", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"column_id", "position"})
})
public class Card extends PanacheEntityBase {

    @Id
    @GeneratedValue
    public UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "column_id", nullable = false)
    public Column column;

    @jakarta.persistence.Column(nullable = false)
    public String title;

    @Lob
    public String description;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assignee_id")
    public User assignee;

    @Enumerated(EnumType.STRING)
    @jakarta.persistence.Column(nullable = false)
    public Priority priority = Priority.MEDIUM;

    @jakarta.persistence.Column(name = "due_date")
    public LocalDate dueDate;

    @jakarta.persistence.Column(nullable = false)
    public Integer position;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by", nullable = false)
    public User createdBy;

    @CreationTimestamp
    @jakarta.persistence.Column(name = "created_at", nullable = false, updatable = false)
    public LocalDateTime createdAt;

    @UpdateTimestamp
    @jakarta.persistence.Column(name = "updated_at", nullable = false)
    public LocalDateTime updatedAt;

    // 優先度列挙型
    public enum Priority {
        HIGH, MEDIUM, LOW
    }

    // デフォルトコンストラクタ
    public Card() {}

    // コンストラクタ
    public Card(Column column, String title, String description, User createdBy, Integer position) {
        this.column = column;
        this.title = title;
        this.description = description;
        this.createdBy = createdBy;
        this.position = position;
    }

    // ファインダーメソッド
    public static List<Card> findByColumn(Column column) {
        return list("column = ?1 ORDER BY position", column);
    }

    public static List<Card> findByAssignee(User assignee) {
        return list("assignee", assignee);
    }

    public static List<Card> findByCreatedBy(User createdBy) {
        return list("createdBy", createdBy);
    }

    public static Card findByColumnAndPosition(Column column, Integer position) {
        return find("column = ?1 and position = ?2", column, position).firstResult();
    }

    public static Integer getMaxPosition(Column column) {
        Object result = find("SELECT MAX(c.position) FROM Card c WHERE c.column = ?1", column).firstResult();
        return result != null ? (Integer) result : -1;
    }

    public static List<Card> findByBoard(Board board) {
        return find("SELECT c FROM Card c WHERE c.column.board = ?1 ORDER BY c.column.position, c.position", board).list();
    }

    // カード移動
    @Transactional
    public void moveToColumn(Column newColumn, Integer newPosition) {
        Column oldColumn = this.column;
        Integer oldPosition = this.position;
        
        if (oldColumn.equals(newColumn)) {
            // 同一カラム内での移動
            if (oldPosition.equals(newPosition)) {
                return; // 位置が同じなら何もしない
            }
            
            // 一時的に負の値に移動してユニーク制約を回避
            this.position = -1;
            this.persist();
            
            if (oldPosition < newPosition) {
                // 下に移動：間のカードを上に詰める
                update("position = position - 1 WHERE column = ?1 AND position > ?2 AND position <= ?3 AND position >= 0", 
                       oldColumn, oldPosition, newPosition);
            } else {
                // 上に移動：間のカードを下にずらす
                update("position = position + 1 WHERE column = ?1 AND position >= ?2 AND position < ?3 AND position >= 0", 
                       oldColumn, newPosition, oldPosition);
            }
        } else {
            // 異なるカラム間での移動
            // 一時的に負の値に移動してユニーク制約を回避
            this.position = -1;
            this.persist();
            
            // 元のカラムで後ろのカードを前に詰める
            update("position = position - 1 WHERE column = ?1 AND position > ?2 AND position >= 0", 
                   oldColumn, oldPosition);
            
            // 新しいカラムで指定位置以降のカードを後ろにずらす
            update("position = position + 1 WHERE column = ?1 AND position >= ?2 AND position >= 0", 
                   newColumn, newPosition);
        }
        
        // 最終的な位置を設定
        this.column = newColumn;
        this.position = newPosition;
        this.persist();
    }
}
