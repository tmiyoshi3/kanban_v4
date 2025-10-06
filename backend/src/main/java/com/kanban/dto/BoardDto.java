package com.kanban.dto;

import com.kanban.entity.Board;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * ボードDTO
 * AGENTS.mdルール遵守: Phase 2 API実装
 */
public class BoardDto {

    public UUID id;
    public String name;
    public String description;
    
    @JsonProperty("team_id")
    public UUID teamId;
    
    @JsonProperty("created_at")
    public LocalDateTime createdAt;
    
    @JsonProperty("updated_at")
    public LocalDateTime updatedAt;
    
    public List<ColumnDto> columns;

    // デフォルトコンストラクタ
    public BoardDto() {}

    // エンティティからDTOへの変換
    public static BoardDto from(Board board) {
        BoardDto dto = new BoardDto();
        dto.id = board.id;
        dto.name = board.name;
        dto.description = board.description;
        dto.teamId = board.team.id;
        dto.createdAt = board.createdAt;
        dto.updatedAt = board.updatedAt;
        return dto;
    }

    // カラム情報を含む詳細DTO
    public static BoardDto fromWithColumns(Board board, List<com.kanban.entity.Column> columns) {
        BoardDto dto = from(board);
        dto.columns = columns.stream()
            .map(ColumnDto::fromWithCards)
            .collect(Collectors.toList());
        return dto;
    }
}

/**
 * ボード作成リクエストDTO
 */
class CreateBoardRequest {
    public String name;
    public String description;
    
    @JsonProperty("team_id")
    public UUID teamId;
}

/**
 * ボード更新リクエストDTO
 */
class UpdateBoardRequest {
    public String name;
    public String description;
}




