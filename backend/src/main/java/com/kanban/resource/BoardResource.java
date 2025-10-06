package com.kanban.resource;

import com.kanban.dto.BoardDto;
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
 * ボード管理API
 * AGENTS.mdルール遵守: Phase 2 RESTful API実装
 */
@Path("/api/boards")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@Tag(name = "Board Management", description = "ボード管理API")
public class BoardResource {

    @GET
    @Operation(summary = "全ボード一覧取得", description = "全ボードの一覧を取得します（開発用）")
    public Response getAllBoards() {
        List<Board> boards = Board.listAll();
        List<BoardDto> boardDtos = boards.stream()
            .map(BoardDto::from)
            .collect(Collectors.toList());

        return Response.ok(boardDtos).build();
    }

    @GET
    @Path("/team/{teamId}")
    @Operation(summary = "チームのボード一覧取得", description = "指定されたチームのボード一覧を取得します")
    public Response getBoardsByTeam(@PathParam("teamId") UUID teamId) {
        Team team = Team.findById(teamId);
        if (team == null) {
            return Response.status(Response.Status.NOT_FOUND)
                .entity("{\"error\":\"Team not found\"}")
                .build();
        }

        List<Board> boards = Board.findByTeam(team);
        List<BoardDto> boardDtos = boards.stream()
            .map(BoardDto::from)
            .collect(Collectors.toList());

        return Response.ok(boardDtos).build();
    }

    @GET
    @Path("/{id}")
    @Operation(summary = "ボード詳細取得", description = "指定されたボードの詳細情報（カラム・カード含む）を取得します")
    public Response getBoard(@PathParam("id") UUID id) {
        Board board = Board.findById(id);
        if (board == null) {
            return Response.status(Response.Status.NOT_FOUND)
                .entity("{\"error\":\"Board not found\"}")
                .build();
        }

        List<Column> columns = Column.findByBoard(board);
        BoardDto boardDto = BoardDto.fromWithColumns(board, columns);

        return Response.ok(boardDto).build();
    }

    @POST
    @Transactional
    @Operation(summary = "ボード作成", description = "新しいボードを作成し、デフォルトカラムを設定します")
    public Response createBoard(CreateBoardRequest request) {
        // バリデーション
        if (request.name == null || request.name.trim().isEmpty()) {
            return Response.status(Response.Status.BAD_REQUEST)
                .entity("{\"error\":\"Board name is required\"}")
                .build();
        }

        Team team = Team.findById(request.teamId);
        if (team == null) {
            return Response.status(Response.Status.NOT_FOUND)
                .entity("{\"error\":\"Team not found\"}")
                .build();
        }

        // ボード作成
        Board board = new Board(team, request.name.trim(), request.description);
        board.persist();

        // デフォルトカラム作成
        Column.createDefaultColumns(board);

        BoardDto boardDto = BoardDto.from(board);
        return Response.status(Response.Status.CREATED).entity(boardDto).build();
    }

    @PUT
    @Path("/{id}")
    @Transactional
    @Operation(summary = "ボード更新", description = "ボードの名前と説明を更新します")
    public Response updateBoard(@PathParam("id") UUID id, UpdateBoardRequest request) {
        Board board = Board.findById(id);
        if (board == null) {
            return Response.status(Response.Status.NOT_FOUND)
                .entity("{\"error\":\"Board not found\"}")
                .build();
        }

        // バリデーション
        if (request.name == null || request.name.trim().isEmpty()) {
            return Response.status(Response.Status.BAD_REQUEST)
                .entity("{\"error\":\"Board name is required\"}")
                .build();
        }

        // 更新
        board.name = request.name.trim();
        board.description = request.description;
        board.persist();

        BoardDto boardDto = BoardDto.from(board);
        return Response.ok(boardDto).build();
    }

    @DELETE
    @Path("/{id}")
    @Transactional
    @Operation(summary = "ボード削除", description = "ボードとそれに関連するカラム・カードを削除します")
    public Response deleteBoard(@PathParam("id") UUID id) {
        Board board = Board.findById(id);
        if (board == null) {
            return Response.status(Response.Status.NOT_FOUND)
                .entity("{\"error\":\"Board not found\"}")
                .build();
        }

        // 関連するカラムとカードも削除される（CASCADE設定）
        board.delete();

        return Response.noContent().build();
    }

    // 内部クラス：リクエストDTO
    public static class CreateBoardRequest {
        public String name;
        public String description;
        public UUID teamId;
    }

    public static class UpdateBoardRequest {
        public String name;
        public String description;
    }
}
