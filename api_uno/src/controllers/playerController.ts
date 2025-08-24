import { Request, Response } from "express";
import { PlayerService } from "../services";
import { validatePlayer } from "../utils/validation";
import { formatResponse } from "../utils/response";
// IMPORTANDO O RESULT MONAD
import { validatePlayerPipeline, validatePlayerWithErrors, processPlayerData } from "../utils/functional-validation";
import { attempt } from "../utils/result-monad";

export class PlayerController {
  private playerService: PlayerService;

  constructor() {
    this.playerService = new PlayerService();
  }

  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const players = await this.playerService.getAllPlayers();
      res.status(200).json(formatResponse(true, players, "Jogadores encontrados"));
    } catch (error: any) {
      res
        .status(500)
        .json(
          formatResponse(false, null, "Erro interno do servidor", [
            error.message,
          ])
        );
    }
  }

  // MÉTODO ORIGINAL MANTIDO
  async create(req: Request, res: Response): Promise<void> {
    try {
      const validation = validatePlayer(req.body);

      if (!validation.isValid) {
        res
          .status(400)
          .json(
            formatResponse(false, null, "Dados inválidos", validation.errors)
          );
        return;
      }

      const player = await this.playerService.createPlayer(req.body);
      res
        .status(201)
        .json(formatResponse(true, player, "Jogador criado com sucesso"));
    } catch (error: any) {
      res
        .status(500)
        .json(
          formatResponse(false, null, "Erro interno do servidor", [
            error.message,
          ])
        );
    }
  }

  // ================================
  // MÉTODOS USANDO RESULT MONAD
  // ================================

  // DEMONSTRAÇÃO 1: PIPELINE FUNCIONAL COM RESULT MONAD
  async createWithMonad(req: Request, res: Response): Promise<void> {
    try {
      console.log('🔍 Iniciando validação com Result Monad...');
      const validationResult = validatePlayerPipeline(req.body);

      if (validationResult.isFailure()) {
        console.log('❌ Validação falhou:', validationResult.getError());
        res.status(400).json(
          formatResponse(false, null, "Erro de validação", [validationResult.getError()!])
        );
        return;
      }

      // Se chegou aqui, a validação passou - extrair os dados
      const validatedData = validationResult.fold(
        data => {
          console.log('✅ Dados validados com sucesso:', data);
          return data;
        },
        error => null
      );

      if (!validatedData) {
        res.status(400).json(
          formatResponse(false, null, "Erro inesperado na validação")
        );
        return;
      }

      // SIMULANDO CRIAÇÃO SEM BANCO (para demonstração)
      const simulatedPlayer = {
        id: `player_${Date.now()}`,
        ...validatedData,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      console.log('🎉 Player criado via Result Monad:', simulatedPlayer);

      res.status(201).json(
        formatResponse(true, simulatedPlayer, "🎉 Jogador criado com sucesso usando Result Monad! (Pipeline Funcional)")
      );

    } catch (error: any) {
      console.error('💥 Erro interno:', error);
      res.status(500).json(
        formatResponse(false, null, "Erro interno", [error.message])
      );
    }
  }

  // DEMONSTRAÇÃO 2: ACÚMULO DE ERROS
  async createWithErrorAccumulation(req: Request, res: Response): Promise<void> {
    try {
      console.log('🔍 Testando acúmulo de erros...');
      const validation = validatePlayerWithErrors(req.body);

      if (!validation.isValid) {
        console.log('❌ Múltiplos erros encontrados:', validation.errors);
        res.status(400).json(
          formatResponse(false, null, "❌ Múltiplos erros encontrados", validation.errors)
        );
        return;
      }

      // SIMULANDO CRIAÇÃO SEM BANCO
      const simulatedPlayer = {
        id: `player_${Date.now()}`,
        ...validation.data,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      console.log('✅ Player criado com acúmulo de erros:', simulatedPlayer);

      res.status(201).json(
        formatResponse(true, simulatedPlayer, "✅ Jogador criado com validação funcional! (Acúmulo de Erros)")
      );
    } catch (error: any) {
      console.error('💥 Erro interno:', error);
      res.status(500).json(
        formatResponse(false, null, "Erro interno", [error.message])
      );
    }
  }

  // DEMONSTRAÇÃO 3: TRANSFORMAÇÃO AVANÇADA COM MONADS
  async createWithTransformation(req: Request, res: Response): Promise<void> {
    try {
      console.log('🔍 Testando transformação avançada...');
      const result = processPlayerData(req.body);

      if (result.isFailure()) {
        console.log('❌ Falha na transformação:', result.getError());
        res.status(400).json(
          formatResponse(false, null, "Erro de validação", [result.getError()!])
        );
        return;
      }

      const processedData = result.fold(
        data => {
          console.log('✅ Dados processados e transformados:', data);
          return data;
        },
        error => null
      );

      if (!processedData) {
        res.status(400).json(
          formatResponse(false, null, "Erro inesperado no processamento")
        );
        return;
      }

      // SIMULANDO CRIAÇÃO SEM BANCO
      const simulatedPlayer = {
        id: `player_${Date.now()}`,
        name: processedData.name,
        age: processedData.age,
        email: processedData.email,
        username: processedData.username,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      console.log('🚀 Player criado com transformações:', simulatedPlayer);
      
      res.status(201).json(
        formatResponse(true, {
          player: simulatedPlayer,
          metadata: {
            displayName: processedData.displayName,
            category: processedData.category,
            isAdult: processedData.isAdult,
            emailDomain: processedData.emailDomain,
            processedAt: processedData.createdAt,
            transformations: [
              'Nome normalizado',
              'Email em lowercase',
              'Username gerado automaticamente',
              'Categoria baseada na idade',
              'Display name formatado'
            ]
          }
        }, "🚀 Jogador criado e processado com Result Monad! (Transformações Avançadas)")
      );

    } catch (error: any) {
      console.error('💥 Erro interno:', error);
      res.status(500).json(
        formatResponse(false, null, "Erro interno", [error.message])
      );
    }
  }

  // ================================
  // MÉTODOS ORIGINAIS
  // ================================

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const player = await this.playerService.getPlayerById(id as string);

      if (!player) {
        res
          .status(404)
          .json(formatResponse(false, null, "Jogador não encontrado"));
        return;
      }

      res.status(200).json(formatResponse(true, player, "Jogador encontrado"));
    } catch (error: any) {
      res
        .status(500)
        .json(
          formatResponse(false, null, "Erro interno do servidor", [
            error.message,
          ])
        );
    }
  }

  async update(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const validation = validatePlayer(req.body);

      if (!validation.isValid) {
        res
          .status(400)
          .json(
            formatResponse(false, null, "Dados inválidos", validation.errors)
          );
        return;
      }

      const player = await this.playerService.updatePlayer(`${id}`, req.body);
      res.status(200).json(formatResponse(true, player, "Jogador atualizado com sucesso"));
    } catch (error: any) {
      res
        .status(500)
        .json(
          formatResponse(false, null, "Erro interno do servidor", [
            error.message,
          ])
        );
    }
  }

  async delete(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await this.playerService.deletePlayer(`${id}`);
      res.status(200).json(formatResponse(true, null, "Jogador deletado com sucesso"));
    } catch (error: any) {
      res
        .status(500)
        .json(
          formatResponse(false, null, "Erro interno do servidor", [
            error.message,
          ])
        );
    }
  }
}
