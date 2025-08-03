"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlayerRepository = void 0;
const client_1 = require("../database/client");
class PlayerRepository {
    async create(playerData) {
        return await client_1.prisma.player.create({
            data: {
                name: playerData.name.trim(),
                age: playerData.age,
                email: playerData.email.toLowerCase().trim(),
                username: playerData.username.trim(),
                password: playerData.password,
            },
        });
    }
    async findById(id) {
        return await client_1.prisma.player.findUnique({
            where: { id },
        });
    }
    async update(id, playerData) {
        const updateData = {};
        if (playerData.name)
            updateData.name = playerData.name.trim();
        if (playerData.age)
            updateData.age = playerData.age;
        if (playerData.email)
            updateData.email = playerData.email.toLowerCase().trim();
        if (playerData.username)
            updateData.username = playerData.username.trim();
        if (playerData.password)
            updateData.password = playerData.password;
        return await client_1.prisma.player.update({
            where: { id },
            data: updateData,
        });
    }
    async delete(id) {
        await client_1.prisma.player.delete({
            where: { id },
        });
    }
    async findAll() {
        return await client_1.prisma.player.findMany();
    }
}
exports.PlayerRepository = PlayerRepository;
//# sourceMappingURL=playerRepository.js.map