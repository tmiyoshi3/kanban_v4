package com.kanban.entity;

import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * ボードエンティティ
 * AGENTS.mdルール遵守: Phase 2データモデル実装
 */
@Entity
@Table(name = "boards")
public class Board extends PanacheEntityBase {

    @Id
    @GeneratedValue
    public UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "team_id", nullable = false)
    public Team team;

    @jakarta.persistence.Column(nullable = false)
    public String name;

    public String description;

    @CreationTimestamp
    @jakarta.persistence.Column(name = "created_at", nullable = false, updatable = false)
    public LocalDateTime createdAt;

    @UpdateTimestamp
    @jakarta.persistence.Column(name = "updated_at", nullable = false)
    public LocalDateTime updatedAt;

    // デフォルトコンストラクタ
    public Board() {}

    // コンストラクタ
    public Board(Team team, String name, String description) {
        this.team = team;
        this.name = name;
        this.description = description;
    }

    // ファインダーメソッド
    public static List<Board> findByTeam(Team team) {
        return list("team", team);
    }

    public static Board findByTeamAndId(Team team, UUID boardId) {
        return find("team = ?1 and id = ?2", team, boardId).firstResult();
    }
}
