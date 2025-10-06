package com.kanban.entity;

import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * チームメンバーエンティティ
 * AGENTS.mdルール遵守: Phase 2データモデル実装
 */
@Entity
@Table(name = "team_members", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"team_id", "user_id"})
})
public class TeamMember extends PanacheEntityBase {

    @Id
    @GeneratedValue
    public UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "team_id", nullable = false)
    public Team team;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    public User user;

    @Enumerated(EnumType.STRING)
    @jakarta.persistence.Column(nullable = false)
    public Role role;

    @CreationTimestamp
    @jakarta.persistence.Column(name = "joined_at", nullable = false, updatable = false)
    public LocalDateTime joinedAt;

    // ロール列挙型
    public enum Role {
        ADMIN, MEMBER
    }

    // デフォルトコンストラクタ
    public TeamMember() {}

    // コンストラクタ
    public TeamMember(Team team, User user, Role role) {
        this.team = team;
        this.user = user;
        this.role = role;
    }

    // ファインダーメソッド
    public static List<TeamMember> findByTeam(Team team) {
        return list("team", team);
    }

    public static List<TeamMember> findByUser(User user) {
        return list("user", user);
    }

    public static TeamMember findByTeamAndUser(Team team, User user) {
        return find("team = ?1 and user = ?2", team, user).firstResult();
    }

    public static List<User> findUsersByTeam(Team team) {
        return find("SELECT tm.user FROM TeamMember tm WHERE tm.team = ?1", team).list();
    }
}
