package com.kanban.resource;

import com.kanban.dto.ColumnDto;
import com.kanban.entity.*;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.eclipse.microprofile.openapi.annotations.Operation;
import org.eclipse.microprofile.openapi.annotations.tags.Tag;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * カラム管理API
 * AGENTS.mdルール遵守: Phase 2 RESTful API実装
 */
@Path("/api/columns")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@Tag(name = "Column Management", description = "カラム管理API")
public class ColumnResource {

    @GET
    @Path("/board/{boardId}")
    @Operation(summary = "ボードのカラム一覧取得", description = "指定されたボードのカラム一覧を取得します")
    public Response getColumnsByBoard(@PathParam("boardId") UUID boardId) {
        Board board = Board.findById(boardId);
        if (board == null) {
            return Response.status(Response.Status.NOT_FOUND)
                .entity("{\"error\":\"Board not found\"}")
                .build();
        }

        List<Column> columns = Column.findByBoard(board);
        List<ColumnDto> columnDtos = columns.stream()
            .map(ColumnDto::fromWithCards)
            .collect(Collectors.toList());

        return Response.ok(columnDtos).build();
    }

    @GET
    @Path("/{id}")
    @Operation(summary = "カラム詳細取得", description = "指定されたカラムの詳細情報（カード含む）を取得します")
    public Response getColumn(@PathParam("id") UUID id) {
        Column column = Column.findById(id);
        if (column == null) {
            return Response.status(Response.Status.NOT_FOUND)
                .entity("{\"error\":\"Column not found\"}")
                .build();
        }

        ColumnDto columnDto = ColumnDto.fromWithCards(column);
        return Response.ok(columnDto).build();
    }

    @POST
    @Transactional
    @Operation(summary = "カラム作成", description = "新しいカラムを作成します")
    public Response createColumn(CreateColumnRequest request) {
        // バリデーション
        if (request.name == null || request.name.trim().isEmpty()) {
            return Response.status(Response.Status.BAD_REQUEST)
                .entity("{\"error\":\"Column name is required\"}")
                .build();
        }

        Board board = Board.findById(request.boardId);
        if (board == null) {
            return Response.status(Response.Status.NOT_FOUND)
                .entity("{\"error\":\"Board not found\"}")
                .build();
        }

        // ポジション設定（未指定の場合は最後に追加）
        Integer position = request.position;
        if (position == null) {
            Integer maxPosition = Column.getMaxPosition(board);
            position = (maxPosition != null ? maxPosition : -1) + 1;
        }

        // カラム作成
        Column column = new Column(board, request.name.trim(), position);
        column.persist();

        ColumnDto columnDto = ColumnDto.from(column);
        return Response.status(Response.Status.CREATED).entity(columnDto).build();
    }

    @PUT
    @Path("/{id}")
    @Transactional
    @Operation(summary = "カラム更新", description = "カラムの名前と位置を更新します")
    public Response updateColumn(@PathParam("id") UUID id, UpdateColumnRequest request) {
        Column column = Column.findById(id);
        if (column == null) {
            return Response.status(Response.Status.NOT_FOUND)
                .entity("{\"error\":\"Column not found\"}")
                .build();
        }

        // バリデーション
        if (request.name == null || request.name.trim().isEmpty()) {
            return Response.status(Response.Status.BAD_REQUEST)
                .entity("{\"error\":\"Column name is required\"}")
                .build();
        }

        // 更新
        column.name = request.name.trim();
        if (request.position != null) {
            column.position = request.position;
        }
        column.persist();

        ColumnDto columnDto = ColumnDto.from(column);
        return Response.ok(columnDto).build();
    }

    @DELETE
    @Path("/{id}")
    @Transactional
    @Operation(summary = "カラム削除", description = "カラムとそれに関連するカードを削除します")
    public Response deleteColumn(@PathParam("id") UUID id) {
        Column column = Column.findById(id);
        if (column == null) {
            return Response.status(Response.Status.NOT_FOUND)
                .entity("{\"error\":\"Column not found\"}")
                .build();
        }

        // 関連するカードも削除される（CASCADE設定）
        column.delete();

        return Response.noContent().build();
    }

    @PUT
    @Path("/{id}/position")
    @Transactional
    @Operation(summary = "カラム位置更新", description = "カラムの位置を更新します（他のカラムの位置も自動調整）")
    public Response updateColumnPosition(@PathParam("id") UUID id, UpdatePositionRequest request) {
        Column column = Column.findById(id);
        if (column == null) {
            return Response.status(Response.Status.NOT_FOUND)
                .entity("{\"error\":\"Column not found\"}")
                .build();
        }

        if (request.position == null || request.position < 0) {
            return Response.status(Response.Status.BAD_REQUEST)
                .entity("{\"error\":\"Valid position is required\"}")
                .build();
        }

        // 新しい移動メソッドを使用
        column.moveToPosition(request.position);

        ColumnDto columnDto = ColumnDto.from(column);
        return Response.ok(columnDto).build();
    }

    // 内部クラス：リクエストDTO
    public static class CreateColumnRequest {
        public String name;
        public Integer position;
        public UUID boardId;
    }

    public static class UpdateColumnRequest {
        public String name;
        public Integer position;
    }

    public static class UpdatePositionRequest {
        public Integer position;
    }
}


