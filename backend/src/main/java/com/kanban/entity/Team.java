package com.kanban.entity;

import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * チームエンティティ
 * AGENTS.mdルール遵守: Phase 2データモデル実装
 */
@Entity
@Table(name = "teams")
public class Team extends PanacheEntityBase {

    @Id
    @GeneratedValue
    public UUID id;

    @jakarta.persistence.Column(nullable = false)
    public String name;

    public String description;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by", nullable = false)
    public User createdBy;

    @CreationTimestamp
    @jakarta.persistence.Column(name = "created_at", nullable = false, updatable = false)
    public LocalDateTime createdAt;

    @UpdateTimestamp
    @jakarta.persistence.Column(name = "updated_at", nullable = false)
    public LocalDateTime updatedAt;

    // デフォルトコンストラクタ
    public Team() {}

    // コンストラクタ
    public Team(String name, String description, User createdBy) {
        this.name = name;
        this.description = description;
        this.createdBy = createdBy;
    }

    // ファインダーメソッド
    public static List<Team> findByCreatedBy(User user) {
        return list("createdBy", user);
    }

    public static List<Team> findByMember(User user) {
        return find("SELECT DISTINCT t FROM Team t JOIN TeamMember tm ON t.id = tm.team.id WHERE tm.user = ?1", user).list();
    }
}
