using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace GenericApp.Data.Migrations
{
    /// <inheritdoc />
    public partial class newIdSeasonFieldContracts : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "IdSeason",
                table: "Contracts",
                type: "int",
                nullable: true);

            migrationBuilder.UpdateData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: "a18be9c0-aa65-4af8-bd17-00bd9344e577",
                column: "PasswordHash",
                value: "AQAAAAIAAYagAAAAEI9y7QrDoeyJV+QBSH4Dlk5yZhhfNpYprXdBcyZRfL6mMnZFk9mQj/YuW93JQCuI0w==");

            migrationBuilder.CreateIndex(
                name: "IX_Contracts_IdSeason",
                table: "Contracts",
                column: "IdSeason");

            migrationBuilder.AddForeignKey(
                name: "FK_Contracts_Seasons_IdSeason",
                table: "Contracts",
                column: "IdSeason",
                principalTable: "Seasons",
                principalColumn: "IdSeason",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Contracts_Seasons_IdSeason",
                table: "Contracts");

            migrationBuilder.DropIndex(
                name: "IX_Contracts_IdSeason",
                table: "Contracts");

            migrationBuilder.DropColumn(
                name: "IdSeason",
                table: "Contracts");

            migrationBuilder.UpdateData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: "a18be9c0-aa65-4af8-bd17-00bd9344e577",
                column: "PasswordHash",
                value: "AQAAAAIAAYagAAAAEDybxROSGLObsuuHQIdujPbOy/FmYRbO14yg4aDny2H+i5UudzrXuKEEPvus6fp1CA==");
        }
    }
}
